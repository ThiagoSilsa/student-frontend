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
  evolution: { days: [{ start: '2026-12-16', answered: 0, correct: 0 }], weeks: [] },
  mostMissed: [],
  mockExams: [],
  quizzes: [],
  hasQuizzes: true,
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

  it('com curso, leva o curso só para os nomes do edital (§4.18)', async () => {
    makeRequest.mockResolvedValue(EMPTY)
    await performanceService.get('curso-1')
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/performance?courseId=curso-1',
      method: 'GET',
    })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...EMPTY, summary: null })
    await expect(performanceService.get()).rejects.toThrow()
  })
})

const SUBJECTS = {
  courseId: '11111111-1111-4111-8111-111111111111',
  classSize: 30,
  period: '7d',
  from: '2026-12-10',
  to: '2026-12-16',
  totals: { answered: 0, correct: 0 },
  disciplines: [],
  outOfSyllabus: null,
}

describe('performanceService.subjects (§4.6)', () => {
  it('pede o atalho com o curso', async () => {
    makeRequest.mockResolvedValue(SUBJECTS)
    await expect(performanceService.subjects(SUBJECTS.courseId, { period: '7d' })).resolves.toEqual(
      SUBJECTS,
    )
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/me/performance/subjects?courseId=${SUBJECTS.courseId}&period=7d`,
      method: 'GET',
    })
  })

  it('pede o personalizado com os dois dias', async () => {
    makeRequest.mockResolvedValue({ ...SUBJECTS, period: 'custom' })
    await performanceService.subjects(SUBJECTS.courseId, {
      period: 'custom',
      from: '2026-12-01',
      to: '2026-12-05',
    })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/me/performance/subjects?courseId=${SUBJECTS.courseId}&period=custom&from=2026-12-01&to=2026-12-05`,
      method: 'GET',
    })
  })

  it('sem curso, pede sem courseId e aceita a aba sem turma (§4.15)', async () => {
    makeRequest.mockResolvedValue({ ...SUBJECTS, courseId: null, classSize: 0 })
    const subjects = await performanceService.subjects(null, { period: '7d' })
    expect(subjects.courseId).toBeNull()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/performance/subjects?period=7d',
      method: 'GET',
    })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...SUBJECTS, period: 'week' })
    await expect(performanceService.subjects(SUBJECTS.courseId, { period: '7d' })).rejects.toThrow()
  })
})
