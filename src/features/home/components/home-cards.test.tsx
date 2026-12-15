import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { ErrorNotebookCard, FlashcardsCard, MockExamCard, RankingCard } from './home-cards'

import type { HomeSummary } from '../types/home.types'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

const FLASHCARDS: NonNullable<HomeSummary['flashcards']> = {
  dueToday: 20,
  reviewToday: 6,
  newToday: 14,
  reviewedToday: 0,
  returningCount: 0,
  nextReturnAt: null,
  deckSize: 55,
}

const NOTEBOOK: HomeSummary['errorNotebook'] = {
  lastWeekStart: '2026-12-07',
  lastWeekEnd: '2026-12-13',
  lastWeekQuestions: 9,
  currentWeekQuestions: 0,
}

const RANKING: NonNullable<HomeSummary['ranking']> = {
  position: 4,
  total: 21,
  correct: 30,
  answered: 44,
  gapToNext: 3,
}

const EXAM: NonNullable<HomeSummary['nextMockExam']> = {
  status: 'pending',
  id: '8a1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f',
  name: 'Simulado 2',
  questionCount: 40,
  durationMinutes: 120,
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('cards do Início', () => {
  it('mostra o lote do dia e o baralho, e o aviso sem flashcard (§5)', () => {
    const { rerender } = render(<FlashcardsCard flashcards={FLASHCARDS} />)
    expect(screen.getByText('Baralho do curso com 55 cards')).toBeTruthy()
    expect(screen.getByText('6 para revisar · 14 novos')).toBeTruthy()

    rerender(
      <FlashcardsCard
        flashcards={{
          dueToday: 0,
          reviewToday: 0,
          newToday: 0,
          reviewedToday: 0,
          returningCount: 0,
          nextReturnAt: null,
          deckSize: 0,
        }}
      />,
    )
    expect(screen.getByText('Este curso ainda não tem flashcards.')).toBeTruthy()

    rerender(
      <FlashcardsCard
        flashcards={{
          dueToday: 0,
          reviewToday: 0,
          newToday: 0,
          reviewedToday: 20,
          returningCount: 0,
          nextReturnAt: null,
          deckSize: 55,
        }}
      />,
    )
    expect(screen.getByText('Lote do dia concluído')).toBeTruthy()
    expect(screen.getByText('20 cards revisados hoje')).toBeTruthy()
  })

  it('diz quantos cards voltam em minutos e a hora do próximo, também com o lote concluído (§5.3)', () => {
    const at = new Date(2026, 11, 17, 14, 15)
    render(
      <FlashcardsCard
        flashcards={{
          dueToday: 0,
          reviewToday: 0,
          newToday: 0,
          reviewedToday: 20,
          returningCount: 2,
          nextReturnAt: at.toISOString(),
          deckSize: 55,
        }}
      />,
    )
    expect(screen.getByText('Lote do dia concluído')).toBeTruthy()
    expect(screen.getByText('2 cards voltam; o próximo às 14:15')).toBeTruthy()
  })

  it('mostra o caderno da semana passada e os erros desta (§6)', () => {
    render(<ErrorNotebookCard notebook={NOTEBOOK} />)

    expect(screen.getByText('questões para revisar')).toBeTruthy()
    expect(screen.getByText('Nesta semana, nenhum erro até agora.')).toBeTruthy()
  })

  it('mostra a posição e quanto falta para subir (§7)', () => {
    render(<RankingCard ranking={RANKING} />)

    expect(screen.getByText('4º')).toBeTruthy()
    expect(screen.getByText('Faltam 3 acertos para subir.')).toBeTruthy()
  })

  it('diz "nenhum acerto" em vez de "0 acerto"', () => {
    render(<RankingCard ranking={{ ...RANKING, correct: 0 }} />)

    expect(screen.getByText('Nenhum acerto na semana, nas questões do curso')).toBeTruthy()
  })

  it('mostra o próximo simulado e o curso sem simulado (§8)', () => {
    const { rerender } = render(<MockExamCard exam={EXAM} />)
    expect(screen.getByText('40 questões · 120 min')).toBeTruthy()

    rerender(<MockExamCard exam={{ status: 'none' }} />)
    expect(screen.getByText('Este curso ainda não tem simulado.')).toBeTruthy()
  })
})
