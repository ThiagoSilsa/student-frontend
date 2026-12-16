import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { FlashcardsPage } from './flashcards-page'

/* Sem curso, Flashcards pede um curso, também na sessão (regras de Flashcards, §2.6; D65). */

const student = {
  activeCourseId: null as string | null,
  activeCourse: null as { name: string } | null,
}
const address = { study: undefined as string | undefined, topicId: null, open: undefined }
const useFlashcardDeck = vi.fn()
const useFlashcardSession = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock('#/app/providers/student-course-provider', () => ({
  useStudentCourse: () => student,
}))

vi.mock('../hooks/use-flashcards', () => ({
  useFlashcardDeck: (...args: unknown[]) => useFlashcardDeck(...args),
  useFlashcardSession: (...args: unknown[]) => useFlashcardSession(...args),
  useReviewFlashcard: () => ({ mutate: vi.fn(), isPending: false }),
}))

vi.mock('../hooks/use-flashcards-search', () => ({
  useFlashcardsSearch: () => ({ ...address, setOpen: vi.fn() }),
}))

const pending = { data: undefined, isError: false, refetch: vi.fn() }

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

beforeEach(() => {
  useFlashcardDeck.mockReset().mockReturnValue(pending)
  useFlashcardSession.mockReset().mockReturnValue(pending)
})

describe('FlashcardsPage (regras de Flashcards, §2.6)', () => {
  it('sem curso, mostra o convite e não busca o baralho', () => {
    student.activeCourseId = null
    address.study = undefined
    render(<FlashcardsPage />)

    expect(screen.getByRole('heading', { name: 'Os flashcards são de um curso' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Escolher curso/ }).getAttribute('href')).toBe(
      '/onboarding',
    )
    expect(useFlashcardDeck).not.toHaveBeenCalled()
  })

  it('sem curso, a sessão pedida pelo endereço também dá lugar ao convite', () => {
    student.activeCourseId = null
    address.study = 'today'
    render(<FlashcardsPage />)

    expect(screen.getByText('Os flashcards são de um curso')).toBeTruthy()
    expect(useFlashcardSession).not.toHaveBeenCalled()
  })

  it('com curso, busca o baralho do curso, sem o convite', () => {
    student.activeCourseId = 'angra'
    student.activeCourse = { name: 'GCM de Angra dos Reis' }
    address.study = undefined
    render(<FlashcardsPage />)

    expect(screen.queryByText('Os flashcards são de um curso')).toBeNull()
    expect(useFlashcardDeck).toHaveBeenCalledWith('angra')
  })
})
