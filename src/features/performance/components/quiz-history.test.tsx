import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { QuizHistory } from './quiz-history'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('QuizHistory (regras de Desempenho, §8 e §4.20)', () => {
  it('vazio, com quiz no curso, leva aos quizzes', () => {
    render(<QuizHistory items={[]} hasQuizzes />)
    expect(screen.getByText('Nenhum quiz respondido ainda.')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Ver quizzes' }).getAttribute('href')).toBe('/quiz')
  })

  it('vazio, sem curso, não leva aos quizzes (D68)', () => {
    render(<QuizHistory items={[]} hasQuizzes={false} />)
    expect(screen.getByText('Nenhum quiz respondido ainda.')).not.toBeNull()
    expect(screen.queryByRole('link', { name: 'Ver quizzes' })).toBeNull()
  })

  it('com quizzes respondidos, mostra a tabela, com ou sem curso', () => {
    render(
      <QuizHistory
        hasQuizzes={false}
        items={[
          {
            quizId: '11111111-1111-4111-8111-111111111111',
            name: 'Quiz da Lei de Tortura',
            disciplineName: 'Direitos Humanos',
            itemCount: 10,
            seen: 4,
            mastered: 3,
            answers: 5,
            correct: 4,
            lastAnsweredAt: '2026-12-15T15:00:00.000Z',
          },
        ]}
      />,
    )
    expect(screen.getByRole('rowheader', { name: /Quiz da Lei de Tortura/ })).not.toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
