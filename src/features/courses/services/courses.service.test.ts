import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import coursesService from './courses.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)
const COURSE_ID = '6f1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f'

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

  it('grava a escolha em PUT /me/courses', async () => {
    const me = {
      id: 'demo-aluno',
      name: 'Aluno Demo',
      email: 'aluno@exemplo.com',
      courseIds: [COURSE_ID],
      activeCourseId: COURSE_ID,
    }
    makeRequest.mockResolvedValue(me)

    await expect(coursesService.updateMyCourses([COURSE_ID])).resolves.toEqual(me)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/courses',
      method: 'PUT',
      body: { courseIds: [COURSE_ID] },
    })
  })
})
