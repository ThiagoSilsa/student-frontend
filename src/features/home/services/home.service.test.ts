import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import homeService from './home.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

describe('homeService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('pede o Início do curso e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({})

    await expect(homeService.getSummary('curso 1')).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/home?courseId=curso%201',
      method: 'GET',
    })
  })

  it('sem curso, pede o Início sem o curso na consulta (regras do Início, §2.6)', async () => {
    makeRequest.mockResolvedValue({})

    await expect(homeService.getSummary(null)).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({ endpoint: '/me/home', method: 'GET' })
  })
})
