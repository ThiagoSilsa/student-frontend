import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import coursesService from './courses.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

describe('coursesService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('pede a primeira página do catálogo, 10 cursos (regras, §5.9)', async () => {
    makeRequest.mockResolvedValue({ data: [], count: 0 })

    await expect(coursesService.listCourses()).resolves.toEqual({ data: [], count: 0 })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/courses?limit=10&offset=0',
      method: 'GET',
    })
  })

  it('manda a busca sem os espaços das pontas e o deslocamento da página', async () => {
    makeRequest.mockResolvedValue({ data: [], count: 0 })

    await coursesService.listCourses({ search: '  são gonçalo ', page: 3 })

    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/courses?search=s%C3%A3o+gon%C3%A7alo&limit=10&offset=20',
      method: 'GET',
    })
  })
})
