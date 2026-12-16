import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { LearnPage } from './learn-page'

/* Sem curso, o Aprendizado pede um curso, em qualquer endereço (regras de Aprendizado, §2.7; D65). */

const student = {
  activeCourseId: null as string | null,
  activeCourse: null as { name: string } | null,
}
const useLearnIndex = vi.fn()
const useLearnTopic = vi.fn()
const useLearnSearch = vi.fn()
const search = { topicId: 'topic-1', view: 'map', q: undefined } as Record<string, unknown>

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock('#/app/providers/student-course-provider', () => ({
  useStudentCourse: () => student,
}))

vi.mock('../hooks/use-learn', () => ({
  useLearnIndex: (...args: unknown[]) => useLearnIndex(...args),
  useLearnTopic: (...args: unknown[]) => useLearnTopic(...args),
  useLearnSearch: (...args: unknown[]) => useLearnSearch(...args),
}))

vi.mock('../hooks/use-learn-search-params', () => ({
  useLearnSearchParams: () => ({ search, update: vi.fn() }),
}))

const pending = { data: undefined, isError: false, refetch: vi.fn() }

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

beforeEach(() => {
  useLearnIndex.mockReset().mockReturnValue(pending)
  useLearnTopic.mockReset().mockReturnValue(pending)
  useLearnSearch.mockReset().mockReturnValue(pending)
})

describe('LearnPage (regras de Aprendizado, §2.7)', () => {
  it('sem curso, mostra o convite com o link e não busca nada, mesmo com o assunto no endereço', () => {
    student.activeCourseId = null
    student.activeCourse = null
    render(<LearnPage />)

    expect(screen.getByRole('heading', { name: 'O Aprendizado é de um curso' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Escolher curso/ }).getAttribute('href')).toBe(
      '/onboarding',
    )
    expect(useLearnIndex).not.toHaveBeenCalled()
    expect(useLearnTopic).not.toHaveBeenCalled()
    expect(useLearnSearch).not.toHaveBeenCalled()
  })

  it('com curso, busca o índice do curso, sem o convite', () => {
    student.activeCourseId = 'angra'
    student.activeCourse = { name: 'GCM de Angra dos Reis' }
    render(<LearnPage />)

    expect(screen.queryByText('O Aprendizado é de um curso')).toBeNull()
    expect(screen.getByText('GCM de Angra dos Reis')).toBeTruthy()
    expect(useLearnIndex).toHaveBeenCalledWith('angra')
  })
})
