import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import mockExamsService from './mock-exams.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const EXAM = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
const ATTEMPT = '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a'
const QUESTION = '8e3f5a1b-4c6d-4e9f-8a1b-1c2d3e4f5a6b'
const NOW = '2026-12-14T12:00:00.000Z'

const ATTEMPT_VIEW = {
  id: ATTEMPT,
  mockExamId: EXAM,
  mockExamName: 'Simulado 1',
  courseId: COURSE,
  status: 'in_progress',
  startedAt: NOW,
  expiresAt: '2026-12-14T17:00:00.000Z',
  finishedAt: null,
  timedOut: false,
  courseLeft: false,
  durationMinutes: 300,
  questions: [
    {
      id: QUESTION,
      code: 100001,
      sectionName: 'Língua Portuguesa',
      statement: 'Enunciado',
      alternatives: ['a', 'b', 'c', 'd', 'e'],
      choiceIndex: null,
      correction: null,
    },
  ],
  result: null,
}

describe('mockExamsService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lista os simulados do curso e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValueOnce({ data: [] })
    await expect(mockExamsService.list(COURSE)).resolves.toEqual({ data: [] })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/mock-exams?courseId=${COURSE}`,
      method: 'GET',
    })

    makeRequest.mockResolvedValueOnce({ items: [] })
    await expect(mockExamsService.list(COURSE)).rejects.toThrow()
  })

  it('pede o simulado e começa a prova (§3)', async () => {
    makeRequest.mockResolvedValueOnce({ id: EXAM })
    await expect(mockExamsService.get(EXAM)).rejects.toThrow()
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: `/mock-exams/${EXAM}`, method: 'GET' })

    makeRequest.mockResolvedValueOnce(ATTEMPT_VIEW)
    await expect(mockExamsService.start(EXAM)).resolves.toMatchObject({ id: ATTEMPT })
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/mock-exams/${EXAM}/attempts`,
      method: 'POST',
    })
  })

  it('lê a tentativa, salva a marcação e entrega (§4)', async () => {
    makeRequest.mockResolvedValueOnce(ATTEMPT_VIEW)
    await expect(mockExamsService.getAttempt(ATTEMPT)).resolves.toMatchObject({
      status: 'in_progress',
    })
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/mock-exam-attempts/${ATTEMPT}`,
      method: 'GET',
    })

    const choice = { questionId: QUESTION, choiceIndex: 2 }
    makeRequest.mockResolvedValueOnce(choice)
    await expect(mockExamsService.saveChoice(ATTEMPT, choice)).resolves.toEqual(choice)
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/mock-exam-attempts/${ATTEMPT}/answers/${QUESTION}`,
      method: 'PUT',
      body: { choiceIndex: 2 },
    })

    makeRequest.mockResolvedValueOnce(ATTEMPT_VIEW)
    await mockExamsService.submit(ATTEMPT, [choice])
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/mock-exam-attempts/${ATTEMPT}/submit`,
      method: 'POST',
      body: { choices: [choice] },
    })
  })
})
