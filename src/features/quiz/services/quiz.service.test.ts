import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import quizService from './quiz.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const QUIZ = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
const ITEM = '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a'

const STATS = { itemCount: 1, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 }

const DETAIL = {
  id: QUIZ,
  kind: 'classify',
  name: 'SUSP',
  title: 'Princípio, diretriz ou objetivo?',
  about: 'Lei 13.675',
  description: 'Descrição',
  fixedOptionOrder: false,
  disciplineName: 'Legislação da Guarda',
  guide: [],
  stats: STATS,
  breakdown: [],
  prompt: 'É princípio, diretriz ou objetivo?',
  lists: [
    { key: 'P', name: 'Princípio', plural: 'Princípios' },
    { key: 'D', name: 'Diretriz', plural: 'Diretrizes' },
  ],
  items: [
    { id: ITEM, text: 'Texto', state: { attempts: 0, mastered: false, pendingError: false } },
  ],
}

const CORRECTION = {
  itemId: ITEM,
  correct: true,
  given: 'P',
  answer: 'P',
  article: 'Art. 4º, I',
  hint: 'Dica',
  twins: [],
  excerpts: [],
  doctrine: null,
  wrongOptions: [],
  history: { attempts: 1, correctCount: 1 },
}

describe('quizService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lista os quizzes do curso e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValueOnce({ data: [] })
    await expect(quizService.list(COURSE)).resolves.toEqual({ data: [] })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/quizzes?courseId=${COURSE}`,
      method: 'GET',
    })

    makeRequest.mockResolvedValueOnce({ items: [] })
    await expect(quizService.list(COURSE)).rejects.toThrow()
  })

  it('busca o quiz no curso ativo', async () => {
    makeRequest.mockResolvedValueOnce(DETAIL)
    await expect(quizService.get(QUIZ, COURSE)).resolves.toEqual(DETAIL)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/quizzes/${QUIZ}?courseId=${COURSE}`,
      method: 'GET',
    })
  })

  it('sem curso, pede a lista e o quiz sem courseId (§2.6)', async () => {
    makeRequest.mockResolvedValueOnce({ data: [] })
    await quizService.list(null)
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: '/quizzes', method: 'GET' })
    makeRequest.mockResolvedValueOnce(DETAIL)
    await quizService.get(QUIZ, null)
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: `/quizzes/${QUIZ}`, method: 'GET' })
  })

  it('envia a resposta e lê a correção', async () => {
    makeRequest.mockResolvedValueOnce(CORRECTION)
    await expect(quizService.answer(QUIZ, { itemId: ITEM, answer: 'P' })).resolves.toEqual(
      CORRECTION,
    )
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/quizzes/${QUIZ}/answers`,
      method: 'POST',
      body: { itemId: ITEM, answer: 'P' },
    })

    makeRequest.mockResolvedValueOnce({ ...CORRECTION, history: null })
    await expect(quizService.answer(QUIZ, { itemId: ITEM, answer: 'P' })).rejects.toThrow()
  })
})
