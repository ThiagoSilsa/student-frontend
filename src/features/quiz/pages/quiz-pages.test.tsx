import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { QuizListPage } from './quiz-list-page'
import { QuizPage } from './quiz-page'

/* Sem curso, o Quiz pede um curso, na lista e no quiz aberto pelo link (regras de Quiz, §2.7; D65). */

const student = {
  activeCourseId: null as string | null,
  activeCourse: null as { name: string } | null,
}
const useQuizList = vi.fn()
const useQuizDetail = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  getRouteApi: () => ({ useParams: () => ({ quizId: 'quiz-1' }) }),
}))

vi.mock('#/app/providers/student-course-provider', () => ({
  useStudentCourse: () => student,
}))

vi.mock('../hooks/use-quizzes', () => ({
  useQuizList: (...args: unknown[]) => useQuizList(...args),
  useQuizDetail: (...args: unknown[]) => useQuizDetail(...args),
}))

vi.mock('../hooks/use-quiz-list-search', () => ({
  useQuizListSearch: () => ({ disciplineId: undefined, setDisciplineId: vi.fn() }),
}))

vi.mock('../hooks/use-quiz-discipline-memory', () => ({
  useQuizDisciplineMemory: () => ({ remembered: null, remember: vi.fn() }),
}))

vi.mock('../hooks/use-quiz-run', () => ({ useQuizRun: vi.fn() }))

const pending = { data: undefined, isError: false, error: null, refetch: vi.fn() }

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

beforeEach(() => {
  useQuizList.mockReset().mockReturnValue(pending)
  useQuizDetail.mockReset().mockReturnValue(pending)
})

describe('Quiz sem curso (regras de Quiz, §2.7)', () => {
  it('a lista mostra o convite e não busca os quizzes', () => {
    student.activeCourseId = null
    render(<QuizListPage />)

    expect(screen.getByRole('heading', { name: 'O quiz é de um curso' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Escolher curso/ }).getAttribute('href')).toBe(
      '/onboarding',
    )
    expect(useQuizList).not.toHaveBeenCalled()
  })

  it('o quiz aberto pelo link mostra o convite, com a volta aos quizzes, e não busca o quiz', () => {
    student.activeCourseId = null
    render(<QuizPage />)

    expect(screen.getByText('O quiz é de um curso')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Quizzes/ }).getAttribute('href')).toBe('/quiz')
    expect(useQuizDetail).not.toHaveBeenCalled()
  })

  it('com curso, a lista e o quiz buscam no curso, sem o convite', () => {
    student.activeCourseId = 'angra'
    student.activeCourse = { name: 'GCM de Angra dos Reis' }
    render(<QuizListPage />)
    expect(useQuizList).toHaveBeenCalledWith('angra')

    render(<QuizPage />)
    expect(useQuizDetail).toHaveBeenCalledWith('angra', 'quiz-1')
    expect(screen.queryByText('O quiz é de um curso')).toBeNull()
  })
})
