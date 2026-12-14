import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import performanceService from './performance.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const EMPTY = {
  today: '2026-12-16',
  summary: {
    answered: 0,
    correct: 0,
    questions: 0,
    mockExams: 0,
    flashcardReviews: 0,
    summariesReviewed: 0,
  },
  disciplines: [],
  evolution: { days: [{ start: '2026-12-16', answered: 0, correct: 0 }], weeks: [] },
  mostMissed: [],
  mockExams: [],
  quizzes: [],
}

beforeEach(() => {
  makeRequest.mockReset()
})

describe('performanceService', () => {
  it('pede o Desempenho sem curso e valida a resposta', async () => {
    makeRequest.mockResolvedValue(EMPTY)
    await expect(performanceService.get()).resolves.toEqual(EMPTY)
    expect(makeRequest).toHaveBeenCalledWith({ endpoint: '/me/performance', method: 'GET' })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...EMPTY, summary: null })
    await expect(performanceService.get()).rejects.toThrow()
  })
})
