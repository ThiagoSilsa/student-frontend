import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import studentProfileService from './student-profile.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const ME = {
  id: 'demo-aluno',
  name: 'Aluno Demo',
  email: 'aluno@exemplo.com',
  courseIds: ['6f1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f'],
  activeCourseId: '6f1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f',
}

describe('studentProfileService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lê o aluno em GET /me', async () => {
    makeRequest.mockResolvedValue(ME)

    await expect(studentProfileService.getMe()).resolves.toEqual(ME)
    expect(makeRequest).toHaveBeenCalledWith({ endpoint: '/me', method: 'GET' })
  })

  it('recusa uma resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...ME, courseIds: 'nenhum' })

    await expect(studentProfileService.getMe()).rejects.toThrow()
  })

  it('lista os cursos do aluno em GET /me/courses', async () => {
    makeRequest.mockResolvedValue({ data: [], count: 0 })

    await expect(studentProfileService.listMyCourses()).resolves.toEqual({ data: [], count: 0 })
    expect(makeRequest).toHaveBeenCalledWith({ endpoint: '/me/courses', method: 'GET' })
  })

  it('troca o curso ativo em PUT /me/active-course', async () => {
    makeRequest.mockResolvedValue(ME)

    await studentProfileService.setActiveCourse(ME.activeCourseId)

    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/active-course',
      method: 'PUT',
      body: { courseId: ME.activeCourseId },
    })
  })

  it('grava os cursos em PUT /me/courses', async () => {
    makeRequest.mockResolvedValue(ME)

    await expect(studentProfileService.updateMyCourses(ME.courseIds)).resolves.toEqual(ME)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/courses',
      method: 'PUT',
      body: { courseIds: ME.courseIds },
    })
  })
})
