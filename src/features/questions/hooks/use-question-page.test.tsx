import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

// Hook
import { useQuestionPage } from './use-question-page'

// Services
import questionsService from '../services/questions.service'

// Types
import type { QuestionToSolve } from '../types/questions.types'

vi.mock('../services/questions.service', () => ({
  default: { list: vi.fn(), answer: vi.fn(), getHistory: vi.fn(), getStatistics: vi.fn() },
}))

const list = vi.mocked(questionsService.list)
const answer = vi.mocked(questionsService.answer)

const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const SCOPE = {
  kind: 'course' as const,
  courseId: COURSE,
  questionScope: 'course' as const,
  filters: {},
}

/** Uma questão da página, com o id pela posição. */
function question(position: number): QuestionToSolve {
  return {
    id: `00000000-0000-4000-8000-${String(position).padStart(12, '0')}`,
    code: 100000 + position,
    discipline: { id: COURSE, name: 'Português' },
    topic: { id: COURSE, name: 'Crase' },
    subtopic: null,
    otherTopics: [],
    origin: 'original',
    board: null,
    year: null,
    organization: null,
    position: null,
    format: 'palavra',
    difficulty: 'easy',
    statement: `Enunciado ${position}`,
    alternatives: ['a', 'b', 'c', 'd', 'e'],
    version: 1,
    previousAnswers: null,
    myReport: null,
  }
}

/** Uma página de 5 questões num recorte de 23. */
function pageOf(offset: number, limit: number) {
  const data = Array.from({ length: Math.min(limit, 23 - offset) }, (_, i) =>
    question(offset + i + 1),
  )
  return { data, count: 23, offset, limit }
}

function press(code: string, key = '', shiftKey = false) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code, key, shiftKey, bubbles: true }))
  })
}

let client: QueryClient
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  list.mockImplementation(async (request) => pageOf(request.offset, request.limit))
})

afterEach(() => {
  vi.clearAllMocks()
  client.clear()
})

describe('useQuestionPage (regras de Questões, §3.8 e §4.10 a §4.13)', () => {
  it('busca a página pedida no tamanho pedido e diz as posições dela', async () => {
    const setPaging = vi.fn()
    const { result } = renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { page: 2, pageSize: 5 },
          setPaging,
        }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ offset: 5, limit: 5 }))
    expect(result.current.range).toEqual({ first: 6, last: 10 })
    expect(result.current.pageCount).toBe(5)
    expect(result.current.questions).toHaveLength(5)
    expect(setPaging).not.toHaveBeenCalled()
  })

  it('os atalhos agem só na questão ativa: a primeira, ou a escolhida (§4.11)', async () => {
    const { result } = renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { pageSize: 5 },
          setPaging: vi.fn(),
        }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    const [first, second] = result.current.questions
    expect(result.current.activeId).toBe(first.id)

    press('KeyB', 'b')
    expect(result.current.stateOf(first.id).selected).toBe(1)

    act(() => result.current.activate(second.id))
    press('KeyC', 'c')
    press('KeyA', 'A', true)
    expect(result.current.stateOf(second.id)).toMatchObject({ selected: 2, cut: [0] })
    expect(result.current.stateOf(first.id).selected).toBe(1)
  })

  it('Enter responde a ativa e abre o Gabarito; de novo, passa à seguinte (§4.11 e §4.13)', async () => {
    answer.mockImplementation(async (questionId, payload) => ({
      answer: {
        id: '00000000-0000-4000-8000-0000000000aa',
        questionId,
        choiceIndex: payload.choiceIndex,
        correct: true,
        answeredAt: '2026-12-15T12:00:00.000Z',
        origin: 'questions',
        notebookId: null,
      },
      correction: {
        correctIndex: payload.choiceIndex,
        article: 'Art. 1º',
        excerpts: [],
        summaries: [],
        comment: 'ok',
      },
    }))
    const { result } = renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { pageSize: 5 },
          setPaging: vi.fn(),
        }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    const [first, second] = result.current.questions
    expect(result.current.tabOf(first.id)).toBeNull()

    press('KeyD', 'd')
    press('Enter', 'Enter')
    await waitFor(() => expect(result.current.stateOf(first.id).answered).not.toBeNull())
    expect(answer).toHaveBeenCalledWith(first.id, { choiceIndex: 3, origin: 'questions' })
    expect(result.current.tabOf(first.id)).toBe('solution')
    expect(result.current.tabOf(second.id)).toBeNull()
    await waitFor(() => expect(result.current.isSending(first.id)).toBe(false))

    press('Enter', 'Enter')
    expect(result.current.activeId).toBe(second.id)
    expect(result.current.scrollRequest).toEqual({ target: 'question', questionId: second.id })
  })

  it('as setas trocam de página, e o tamanho mantém a primeira questão (§3.8 e §4.12)', async () => {
    const setPaging = vi.fn()
    const { result } = renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { page: 2 },
          setPaging,
        }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.pageSize).toBe(20)

    press('ArrowRight', 'ArrowRight')
    // A página 2 de 20 já é a última de 23 questões.
    expect(setPaging).not.toHaveBeenCalled()
    press('ArrowLeft', 'ArrowLeft')
    expect(setPaging).toHaveBeenLastCalledWith({ page: 1, pageSize: 20 })
    expect(result.current.scrollRequest).toEqual({ target: 'top' })

    act(() => result.current.setPageSize(5))
    expect(setPaging).toHaveBeenLastCalledWith({ page: 5, pageSize: 5 })
  })

  it('o link com a posição abre a página dela, com a questão ativa, e a posição sai (§3.8)', async () => {
    const setPaging = vi.fn()
    const { result } = renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { position: 7, pageSize: 5 },
          setPaging,
        }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ offset: 5, limit: 5 }))
    await waitFor(() => expect(setPaging).toHaveBeenCalledWith({ page: 2, pageSize: 5 }))
    expect(result.current.activeId).toBe(question(7).id)
    expect(result.current.scrollRequest).toEqual({
      target: 'question',
      questionId: question(7).id,
    })
  })

  it('ao trocar de página, a navegação fica e as questões esperam a página nova (§4.12)', async () => {
    let release: () => void = () => undefined
    const { result, rerender } = renderHook(
      ({ page }: { page: number }) =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { page, pageSize: 5 },
          setPaging: vi.fn(),
        }),
      { wrapper, initialProps: { page: 1 } },
    )
    await waitFor(() => expect(result.current.ready).toBe(true))
    list.mockImplementation(
      (request) =>
        new Promise((resolve) => {
          release = () => resolve(pageOf(request.offset, request.limit))
        }),
    )
    rerender({ page: 2 })
    expect(result.current.ready).toBe(false)
    expect(result.current.questions).toEqual([])
    expect(result.current.pageCount).toBe(5)
    expect(result.current.range).toEqual({ first: 6, last: 10 })
    act(() => release())
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.questions[0].id).toBe(question(6).id)
  })

  it('a página além da última abre a última (§3.8)', async () => {
    const setPaging = vi.fn()
    renderHook(
      () =>
        useQuestionPage({
          scope: SCOPE,
          statusAt: '2026-12-15T12:00:00.000Z',
          paging: { page: 9, pageSize: 10 },
          setPaging,
        }),
      { wrapper },
    )
    await waitFor(() => expect(setPaging).toHaveBeenCalledWith({ page: 3, pageSize: 10 }))
  })
})
