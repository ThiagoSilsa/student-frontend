import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import rankingService from './ranking.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)
const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const WEEK = {
  start: '2026-12-14',
  end: '2026-12-20',
  status: 'partial',
  closesAt: '2026-12-21T03:00:00.000Z',
}
const RANKING = {
  courseId: COURSE,
  week: WEEK,
  weeks: [WEEK],
  entries: [{ position: 1, name: 'Aluno', correct: 3, answered: 4, isMe: true }],
  me: { position: 1, total: 1, correct: 3, answered: 4, gapToNext: null },
}

beforeEach(() => {
  makeRequest.mockReset()
})

describe('rankingService', () => {
  it('pede o ranking do curso, com e sem a semana', async () => {
    makeRequest.mockResolvedValue(RANKING)
    await expect(rankingService.get(COURSE)).resolves.toEqual(RANKING)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/ranking?courseId=${COURSE}`,
      method: 'GET',
    })
    await rankingService.get(COURSE, '2026-12-07')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/ranking?courseId=${COURSE}&week=2026-12-07`,
      method: 'GET',
    })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...RANKING, weeks: [] })
    await expect(rankingService.get(COURSE)).rejects.toThrow()
  })
})
