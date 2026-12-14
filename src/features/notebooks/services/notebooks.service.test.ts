import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import notebooksService from './notebooks.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const NOTEBOOK = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const NOW = '2026-12-14T12:00:00.000Z'

const VIEW = {
  id: NOTEBOOK,
  kind: 'custom',
  name: 'Revisão',
  weekStart: null,
  source: 'manual',
  course: null,
  questionCount: 0,
  progress: { answered: 0, correct: 0, wrong: 0 },
  nextPosition: 1,
  solved: false,
  createdAt: NOW,
  resetAt: null,
}

describe('notebooksService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lista os cadernos e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValueOnce({
      data: [VIEW],
      count: 1,
      currentWeek: { weekStart: '2026-12-14', wrongQuestions: 3 },
    })
    await expect(notebooksService.list()).resolves.toMatchObject({ count: 1 })
    expect(makeRequest).toHaveBeenCalledWith({ endpoint: '/notebooks', method: 'GET' })

    makeRequest.mockResolvedValueOnce({ data: [VIEW], count: 1 })
    await expect(notebooksService.list()).rejects.toThrow()
  })

  it('cria vazio, renomeia, reinicia e apaga (regras de Cadernos, §3 e §4.5)', async () => {
    makeRequest.mockResolvedValue(VIEW)

    await notebooksService.createEmpty('Revisão')
    await notebooksService.rename(NOTEBOOK, 'Outro')
    await notebooksService.reset(NOTEBOOK)
    makeRequest.mockResolvedValueOnce(null)
    await notebooksService.remove(NOTEBOOK)

    expect(makeRequest.mock.calls.map(([request]) => request)).toEqual([
      {
        endpoint: '/notebooks',
        method: 'POST',
        body: { source: 'manual', name: 'Revisão', questionIds: [] },
      },
      { endpoint: `/notebooks/${NOTEBOOK}`, method: 'PATCH', body: { name: 'Outro' } },
      { endpoint: `/notebooks/${NOTEBOOK}/reset`, method: 'POST' },
      { endpoint: `/notebooks/${NOTEBOOK}`, method: 'DELETE' },
    ])
  })
})
