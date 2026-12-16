// React
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Query
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Provider
import { StudentCourseProvider, useStudentCourse } from './student-course-provider'

// Types
import type { ReactNode } from 'react'

/*
 * A diferença entre a primeira carga que falhou e a nova busca que falhou com
 * os dados na mão (regras de cursos e recorte, §5.16): só a primeira impede a
 * escolha de cursos.
 */

const getMe = vi.fn()
const listMyCourses = vi.fn()

vi.mock('#/shared/services/student-profile.service', () => ({
  default: {
    getMe: () => getMe(),
    listMyCourses: () => listMyCourses(),
    setActiveCourse: vi.fn(),
  },
}))

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }))

const ME = { courseIds: ['angra'], activeCourseId: 'angra' }
const COURSES = { data: [{ id: 'angra', name: 'GCM de Angra dos Reis', shortName: 'GCM Angra' }] }

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <StudentCourseProvider>{children}</StudentCourseProvider>
    </QueryClientProvider>
  )
  return renderHook(() => useStudentCourse(), { wrapper })
}

beforeEach(() => {
  getMe.mockReset()
  listMyCourses.mockReset()
  listMyCourses.mockResolvedValue(COURSES)
})

describe('StudentCourseProvider (regras de cursos e recorte, §5.16)', () => {
  it('a primeira carga de GET /me falhou: isLoadError', async () => {
    getMe.mockRejectedValue(new Error('falhou'))
    const { result } = setup()

    await waitFor(() => expect(result.current.isLoadError).toBe(true))
    expect(result.current.isError).toBe(true)
    expect(result.current.me).toBeNull()
  })

  it('a primeira carga de GET /me/courses falhou: isLoadError, mesmo com o aluno', async () => {
    getMe.mockResolvedValue(ME)
    listMyCourses.mockRejectedValue(new Error('falhou'))
    const { result } = setup()

    await waitFor(() => expect(result.current.isLoadError).toBe(true))
    expect(result.current.me).toEqual(ME)
  })

  it('uma nova busca que falha com os dados na mão não é erro de carga', async () => {
    getMe.mockResolvedValue(ME)
    const { result } = setup()
    await waitFor(() => expect(result.current.me).toEqual(ME))

    getMe.mockRejectedValue(new Error('falhou'))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.isLoadError).toBe(false)
    expect(result.current.me).toEqual(ME)
  })

  it('"Tentar de novo" busca de novo e sai do erro de carga', async () => {
    getMe.mockRejectedValueOnce(new Error('falhou')).mockResolvedValue(ME)
    const { result } = setup()
    await waitFor(() => expect(result.current.isLoadError).toBe(true))

    act(() => result.current.retry())
    await waitFor(() => expect(result.current.isLoadError).toBe(false))
    expect(result.current.isFetching).toBe(false)
    expect(result.current.me).toEqual(ME)
  })
})
