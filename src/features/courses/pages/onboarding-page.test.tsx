import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { OnboardingPage } from './onboarding-page'

/*
 * Confirmar a escolha de cursos também com zero cursos (regras de cursos e
 * recorte, §5.15; D59), e só depois de carregar os cursos do aluno (§5.16).
 */

const navigate = vi.fn()
const mutate = vi.fn()
const retry = vi.fn()
const ANGRA = { id: 'angra', name: 'GCM de Angra dos Reis', shortName: 'GCM Angra' }
const SG = {
  id: 'sg',
  name: 'GCM de São Gonçalo',
  shortName: 'GCM SG',
  kind: 'free',
  contentCounts: { questions: 1, summaries: 1, flashcards: 1 },
}
const student = {
  me: { courseIds: [] as string[] } as { courseIds: string[] } | null,
  courses: [] as (typeof ANGRA)[],
  isLoading: false,
  isLoadError: false,
  isFetching: false,
  retry,
}
const catalog = { data: [] as (typeof SG)[], count: 0 }

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

vi.mock('#/app/providers/student-course-provider', () => ({
  useStudentCourse: () => student,
}))

vi.mock('#/shared/hooks/use-save-my-courses', () => ({
  useSaveMyCourses: () => ({ mutate, isPending: false }),
}))

vi.mock('../hooks/use-course-catalog', () => ({
  useCourseCatalog: () => ({
    data: catalog,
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
  retry.mockReset()
  student.me = { courseIds: [] }
  student.courses = []
  student.isLoading = false
  student.isLoadError = false
  student.isFetching = false
  catalog.data = []
  catalog.count = 0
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
    student.me = null
    student.courses = []
    render(<OnboardingPage />)

    expect(screen.queryByText(/Nenhum curso marcado/)).toBeNull()
    expect(screen.queryByText(/curso escolhido/)).toBeNull()
  })
})

describe('OnboardingPage antes de saber os cursos do aluno (regras de cursos e recorte, §5.16)', () => {
  it('carregando: "Continuar" desabilitado, sem lista para marcar', () => {
    student.me = null
    student.isLoading = true
    catalog.data = [SG]
    catalog.count = 1
    render(<OnboardingPage />)

    expect(screen.getByRole('button', { name: 'Continuar' }).hasAttribute('disabled')).toBe(true)
    expect(screen.queryByRole('checkbox', { name: /São Gonçalo/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Voltar ao Início' }).hasAttribute('disabled')).toBe(
      false,
    )
  })

  it('GET /me falhou: mostra o erro com "Tentar de novo" e não deixa gravar por cima', () => {
    student.me = null
    student.isLoadError = true
    catalog.data = [SG]
    catalog.count = 1
    render(<OnboardingPage />)

    expect(screen.getByRole('alert').textContent).toContain(
      'Não foi possível carregar os seus cursos.',
    )
    expect(screen.queryByRole('checkbox', { name: /São Gonçalo/ })).toBeNull()
    const confirm = screen.getByRole('button', { name: 'Continuar' })
    expect(confirm.hasAttribute('disabled')).toBe(true)
    fireEvent.click(confirm)
    expect(mutate).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('GET /me/courses falhou: o aluno chegou, mas a tela também espera e mostra o erro', () => {
    student.me = { courseIds: [ANGRA.id] }
    student.isLoadError = true
    catalog.data = [SG]
    catalog.count = 1
    render(<OnboardingPage />)

    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continuar' }).hasAttribute('disabled')).toBe(true)
    expect(screen.queryByText(/curso escolhido/)).toBeNull()
  })

  it('"Tentar de novo" espera a nova busca, sem deixar clicar de novo', () => {
    student.me = null
    student.isLoadError = true
    student.isFetching = true
    render(<OnboardingPage />)

    expect(screen.getByRole('button', { name: 'Tentar de novo' }).hasAttribute('disabled')).toBe(
      true,
    )
  })

  it('carregou: os cursos do aluno chegam marcados e marcar um novo grava os dois', () => {
    student.me = { courseIds: [ANGRA.id] }
    student.courses = [ANGRA]
    catalog.data = [SG]
    catalog.count = 1
    render(<OnboardingPage />)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('1 curso escolhido')).toBeTruthy()
    fireEvent.click(screen.getByRole('checkbox', { name: /São Gonçalo/ }))
    expect(screen.getByText('2 cursos escolhidos')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(mutate).toHaveBeenCalledWith([ANGRA.id, SG.id], expect.anything())
  })
})
