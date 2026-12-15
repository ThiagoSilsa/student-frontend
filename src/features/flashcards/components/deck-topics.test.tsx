import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { DeckTopics } from './deck-topics'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

const counts = (
  total: number,
  newCount: number,
  learning: number,
  mastered: number,
  due: number,
) => ({
  total,
  new: newCount,
  learning,
  mastered,
  due,
})

const DISCIPLINES = [
  {
    id: 'd1',
    name: 'Língua Portuguesa',
    topics: [
      { id: 't1', name: 'Crase', counts: counts(10, 4, 3, 3, 2) },
      { id: 't2', name: 'Vírgula', counts: counts(5, 5, 0, 0, 0) },
    ],
  },
  {
    id: 'd2',
    name: 'Informática',
    topics: [{ id: 't3', name: 'Redes', counts: counts(3, 3, 0, 0, 0) }],
  },
]

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('DeckTopics (regras de Flashcards, §2.4)', () => {
  it('fechada, a disciplina mostra os assuntos, os cards e as situações, sem os assuntos', () => {
    render(<DeckTopics disciplines={DISCIPLINES} openIds={[]} onToggle={() => {}} />)
    const button = screen.getByRole('button', { name: /Língua Portuguesa/ })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(screen.getByText('2 assuntos · 15 cards')).toBeTruthy()
    expect(screen.getByText('2 vencidos')).toBeTruthy()
    expect(screen.queryByText('Crase')).toBeNull()
  })

  it('aberta, mostra os assuntos; o clique pede para abrir ou fechar', () => {
    const onToggle = vi.fn()
    render(<DeckTopics disciplines={DISCIPLINES} openIds={['d1']} onToggle={onToggle} />)
    expect(
      screen.getByRole('button', { name: /Língua Portuguesa/ }).getAttribute('aria-expanded'),
    ).toBe('true')
    expect(screen.getByText('Crase')).toBeTruthy()
    expect(screen.queryByText('Redes')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Informática/ }))
    expect(onToggle).toHaveBeenCalledWith('d2')
  })
})
