import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

// Hook
import { useQuizRun } from './use-quiz-run'

// Services
import quizService from '../services/quiz.service'

// Types
import type { ChoiceQuizDetail, ClassifyQuizDetail, QuizCorrection } from '../types/quiz.types'

/* A rodada com marcar, cortar e confirmar (regras de Quiz, §5.3, §5.6 e §5.7; D64). */

vi.mock('../services/quiz.service', () => ({
  default: { list: vi.fn(), detail: vi.fn(), answer: vi.fn() },
}))

const answer = vi.mocked(quizService.answer)

const STATE = { attempts: 0, mastered: false, pendingError: false }
const BASE = {
  id: 'q',
  name: 'Quiz',
  title: 'Título',
  about: 'Sobre',
  description: 'Descrição',
  disciplineName: 'Disciplina',
  guide: [],
  stats: { itemCount: 2, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 },
  breakdown: [],
}

const CLASSIFY: ClassifyQuizDetail = {
  ...BASE,
  kind: 'classify',
  fixedOptionOrder: false,
  prompt: 'Qual lista?',
  lists: [
    { key: 'P', name: 'Princípio', plural: 'Princípios' },
    { key: 'D', name: 'Diretriz', plural: 'Diretrizes' },
    { key: 'O', name: 'Objetivo', plural: 'Objetivos' },
  ],
  items: [
    { id: 'a', text: 'Item A', state: STATE },
    { id: 'b', text: 'Item B', state: STATE },
  ],
}

const CHOICE: ChoiceQuizDetail = {
  ...BASE,
  kind: 'choice',
  fixedOptionOrder: true,
  items: [
    {
      id: 'a',
      group: 'G',
      context: 'c',
      prompt: null,
      options: ['um', 'dois', 'três'],
      state: STATE,
    },
  ],
}

function correction(itemId: string, given: string, right: string): QuizCorrection {
  return {
    itemId,
    correct: given === right,
    given,
    answer: right,
    article: null,
    hint: null,
    twins: [],
    excerpts: [],
    doctrine: null,
    wrongOptions: [],
    history: { attempts: 1, correctCount: given === right ? 1 : 0 },
  }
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
  // O sorteio sempre no último: a fila fica na ordem do quiz.
  vi.spyOn(Math, 'random').mockReturnValue(0.999)
  answer.mockImplementation(async (_quizId, variables) =>
    correction(variables.itemId, variables.answer, 'P'),
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  client.clear()
})

describe('useQuizRun (regras de Quiz, §5.6)', () => {
  it('marcar e trocar não respondem; cortar a marcada a desmarca; só o confirmar envia', async () => {
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    expect(result.current.run?.queue).toEqual(['a', 'b'])

    act(() => result.current.select(0))
    act(() => result.current.select(1))
    expect(result.current.run?.draft.selected).toBe('D')
    act(() => result.current.cut(1))
    expect(result.current.run?.draft).toEqual({ selected: null, cut: ['D'] })
    // A cortada não se marca; sem marcada, o confirmar não envia.
    act(() => result.current.select(1))
    act(() => result.current.confirm())
    expect(answer).not.toHaveBeenCalled()

    act(() => result.current.cut(1))
    act(() => result.current.select(2))
    act(() => result.current.confirm())
    await waitFor(() => expect(result.current.run?.records).toHaveLength(1))
    expect(answer).toHaveBeenCalledTimes(1)
    expect(answer).toHaveBeenCalledWith('q', { itemId: 'a', answer: 'O' })
    expect(result.current.run?.records[0].correction.correct).toBe(false)
  })

  it('depois da correção, nada muda no item, e o seguinte começa sem os cortes', async () => {
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    act(() => result.current.cut(2))
    act(() => result.current.select(0))
    act(() => result.current.confirm())
    await waitFor(() => expect(result.current.run?.records).toHaveLength(1))

    const answered = result.current.run
    act(() => result.current.select(1))
    act(() => result.current.cut(0))
    expect(result.current.run).toBe(answered)

    act(() => result.current.next())
    expect(result.current.run?.index).toBe(1)
    expect(result.current.run?.draft).toEqual({ selected: null, cut: [] })
  })

  it('pelo teclado: letra marca, Shift + letra corta, Enter confirma e depois passa', async () => {
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))

    press('KeyD', 'd')
    expect(result.current.run?.draft.selected).toBe('D')
    press('KeyO', 'O', true)
    expect(result.current.run?.draft.cut).toEqual(['O'])
    press('KeyO', 'O', true)
    expect(result.current.run?.draft.cut).toEqual([])
    press('Digit1', '1')
    expect(result.current.run?.draft.selected).toBe('P')
    expect(answer).not.toHaveBeenCalled()

    press('Enter', 'Enter')
    await waitFor(() => expect(result.current.run?.records).toHaveLength(1))
    expect(answer).toHaveBeenCalledWith('q', { itemId: 'a', answer: 'P' })

    press('Enter', 'Enter')
    expect(result.current.run?.index).toBe(1)
  })

  it('no escolher, A a E marca e Shift corta, na ordem das opções', async () => {
    const { result } = renderHook(() => useQuizRun(CHOICE), { wrapper })
    act(() => result.current.start({ kind: 'all' }))

    press('KeyB', 'b')
    expect(result.current.run?.draft.selected).toBe('dois')
    press('KeyC', 'C', true)
    expect(result.current.run?.draft.cut).toEqual(['três'])
    // Sem a quarta opção, a letra D não faz nada.
    press('KeyD', 'd')
    expect(result.current.run?.draft.selected).toBe('dois')
    press('Enter', 'Enter')
    await waitFor(() => expect(answer).toHaveBeenCalledWith('q', { itemId: 'a', answer: 'dois' }))
  })

  it('num campo de texto, as teclas não marcam', () => {
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    const input = document.createElement('input')
    document.body.append(input)
    input.focus()

    press('KeyP', 'p')
    expect(result.current.run?.draft.selected).toBeNull()
    input.remove()
  })

  it('"Encerrar" com a resposta a caminho espera, e o resultado a conta (§5.3)', async () => {
    let deliver: (value: QuizCorrection) => void = () => undefined
    answer.mockImplementation(
      () =>
        new Promise<QuizCorrection>((resolve) => {
          deliver = resolve
        }),
    )
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    act(() => result.current.select(0))
    act(() => result.current.confirm())
    await waitFor(() => expect(result.current.isSending).toBe(true))

    // Com a resposta a caminho, nada muda no item e "Encerrar" não sai.
    act(() => result.current.select(1))
    act(() => result.current.cut(0))
    expect(result.current.run?.draft).toEqual({ selected: 'P', cut: [] })
    act(() => result.current.finish())
    expect(result.current.run).not.toBeNull()

    await act(async () => deliver(correction('a', 'P', 'P')))
    await waitFor(() => expect(result.current.run?.records).toHaveLength(1))
    act(() => result.current.finish())
    expect(result.current.run).toBeNull()
    expect(result.current.result?.map((record) => record.itemId)).toEqual(['a'])
  })

  it('"Encerrar" com um item marcado e não confirmado não o conta', () => {
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    act(() => result.current.select(0))
    act(() => result.current.finish())

    expect(answer).not.toHaveBeenCalled()
    expect(result.current.run).toBeNull()
    expect(result.current.result).toBeNull()
  })

  it('se a gravação falhar, a marcação e os cortes ficam para confirmar de novo (§8)', async () => {
    answer.mockRejectedValueOnce(new Error('falhou'))
    const { result } = renderHook(() => useQuizRun(CLASSIFY), { wrapper })
    act(() => result.current.start({ kind: 'all' }))
    act(() => result.current.cut(2))
    act(() => result.current.select(1))
    act(() => result.current.confirm())
    await waitFor(() => expect(result.current.isSending).toBe(false))
    await waitFor(() => expect(answer).toHaveBeenCalledTimes(1))

    expect(result.current.run?.records).toHaveLength(0)
    expect(result.current.run?.draft).toEqual({ selected: 'D', cut: ['O'] })
    act(() => result.current.confirm())
    await waitFor(() => expect(result.current.run?.records).toHaveLength(1))
  })
})
