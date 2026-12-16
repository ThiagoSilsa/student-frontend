import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import summaryContentService from './summary-content.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const SUMMARY = {
  id: '0b3f6f8e-6a8e-4c1e-9f2a-3d4b5c6d7e8f',
  title: 'Crase',
  articles: 'Gramática',
  topicId: '1c4a7b9d-2e3f-4a5b-8c6d-7e8f9a0b1c2d',
  topicName: 'Crase',
  disciplineName: 'Língua Portuguesa',
  idea: 'A crase é a fusão da preposição "a" com o artigo "a".',
  sections: [],
  pitfalls: [],
  mnemonic: null,
}

describe('summaryContentService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lê o resumo em GET /learn/summaries/:id', async () => {
    makeRequest.mockResolvedValue(SUMMARY)

    await expect(summaryContentService.get(SUMMARY.id)).resolves.toEqual(SUMMARY)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/learn/summaries/${SUMMARY.id}`,
      method: 'GET',
    })
  })

  it('leva o curso ativo, só para a disciplina do edital (regras de Questões, §4.17)', async () => {
    makeRequest.mockResolvedValue(SUMMARY)

    await summaryContentService.get(SUMMARY.id, 'curso-1')
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/learn/summaries/${SUMMARY.id}?courseId=curso-1`,
      method: 'GET',
    })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...SUMMARY, idea: '' })

    await expect(summaryContentService.get(SUMMARY.id)).rejects.toThrow()
  })
})
