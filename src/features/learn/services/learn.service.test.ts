import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import learnService from './learn.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const TOPIC = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
const SUMMARY = '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a'

beforeEach(() => {
  makeRequest.mockReset()
})

describe('learnService', () => {
  it('pede o índice e o assunto do curso', async () => {
    makeRequest.mockResolvedValue({ courseId: COURSE, disciplines: [] })
    await learnService.index(COURSE)
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/learn?courseId=${COURSE}`,
      method: 'GET',
    })
    makeRequest.mockResolvedValue({
      id: TOPIC,
      name: 'Atos',
      disciplineName: 'Direito Administrativo',
      summaries: [],
      mindMap: null,
    })
    const topic = await learnService.topic(COURSE, TOPIC)
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/learn/topics/${TOPIC}?courseId=${COURSE}`,
      method: 'GET',
    })
    expect(topic.mindMap).toBeNull()
  })

  it('sem curso, pede sem courseId (regras de Aprendizado, §2.6)', async () => {
    makeRequest.mockResolvedValue({ courseId: null, disciplines: [] })
    const index = await learnService.index(null)
    expect(index.courseId).toBeNull()
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: '/learn', method: 'GET' })
    makeRequest.mockResolvedValue({ query: 'crase', total: 0, truncated: false, groups: [] })
    await learnService.search(null, 'crase')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: '/learn/search?q=crase',
      method: 'GET',
    })
  })

  it('busca com o termo escapado', async () => {
    makeRequest.mockResolvedValue({ query: 'licença', total: 0, truncated: false, groups: [] })
    await learnService.search(COURSE, 'licença & 30')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/learn/search?courseId=${COURSE}&q=licen%C3%A7a+%26+30`,
      method: 'GET',
    })
  })

  it('marca o revisado e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({
      summaryId: SUMMARY,
      reviewed: true,
      reviewedAt: '2026-12-14T18:00:00.000Z',
    })
    await expect(learnService.setReviewed(SUMMARY, true)).resolves.toMatchObject({
      reviewed: true,
    })
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/learn/summaries/${SUMMARY}/review`,
      method: 'PUT',
      body: { reviewed: true },
    })
    makeRequest.mockResolvedValue({ summaryId: SUMMARY })
    await expect(learnService.setReviewed(SUMMARY, true)).rejects.toThrow()
  })
})
