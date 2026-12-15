import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { OnboardingPage } from './onboarding-page'

/* Confirmar a escolha de cursos também com zero cursos (regras de cursos e recorte, §5.15; D59). */

const navigate = vi.fn()
const mutate = vi.fn()
const ANGRA = { id: 'angra', name: 'GCM de Angra dos Reis', shortName: 'GCM Angra' }
const student = {
  me: { courseIds: [] as string[] } as { courseIds: string[] } | undefined,
  courses: [] as (typeof ANGRA)[],
  isLoading: false,
}

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

vi.mock('#/app/providers/student-course-provider', () => ({
  useStudentCourse: () => student,
}))

vi.mock('#/shared/hooks/use-save-my-courses', () => ({
  useSaveMyCourses: () => ({ mutate, isPending: false }),
}))

vi.mock('../hooks/use-course-catalog', () => ({
  useCourseCatalog: () => ({
    data: { data: [], count: 0 },
    isPending: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}))

vi.mock('#/shared/components/public-page-shell', () => ({
  PublicPageShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

beforeEach(() => {
  navigate.mockReset()
  mutate.mockReset()
})

describe('OnboardingPage (regras de cursos e recorte, §5.15)', () => {
  it('sem curso, "Continuar" fica ativo com zero cursos e leva ao Início sem gravar', () => {
    student.me = { courseIds: [] }
    render(<OnboardingPage />)

    expect(screen.getByText(/você entra sem curso e escolhe um quando quiser/)).toBeTruthy()
    const confirm = screen.getByRole('button', { name: 'Continuar' })
    expect(confirm.hasAttribute('disabled')).toBe(false)

    fireEvent.click(confirm)
    expect(mutate).not.toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith({ to: '/home' })
  })

  it('quem tinha cursos e desmarcou todos confirma a lista vazia e vai ao Início', () => {
    student.me = { courseIds: [ANGRA.id] }
    student.courses = [ANGRA]
    mutate.mockImplementation((_ids: string[], options: { onSuccess: () => void }) =>
      options.onSuccess(),
    )
    render(<OnboardingPage />)
    expect(screen.getByText('1 curso escolhido')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /GCM de Angra dos Reis/ }))
    expect(
      screen.getByText(/ao confirmar, você sai dos seus cursos e segue sem curso/),
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(mutate).toHaveBeenCalledWith([], expect.anything())
    expect(navigate).toHaveBeenCalledWith({ to: '/home' })
  })

  it('antes de saber os cursos do aluno, a linha não diz nada', () => {
    student.me = undefined
    student.courses = []
    render(<OnboardingPage />)

    expect(screen.queryByText(/Nenhum curso marcado/)).toBeNull()
    expect(screen.queryByText(/curso escolhido/)).toBeNull()
  })
})
