import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'

import i18n from '#/i18n'

import {
  ContinueCard,
  DailyGoalCard,
  ErrorNotebookCard,
  FlashcardsCard,
  MockExamCard,
  RankingCard,
} from './home-cards'

import type { HomeSummary } from '../types/home.types'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

const SUMMARY: HomeSummary = {
  courseId: '6f1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f',
  today: '2026-12-17',
  dailyGoal: { target: 20, answeredToday: 12 },
  streak: {
    days: 5,
    studiedToday: false,
    lastDays: [
      { date: '2026-12-11', days: 0 },
      { date: '2026-12-12', days: 1 },
      { date: '2026-12-13', days: 2 },
      { date: '2026-12-14', days: 3 },
      { date: '2026-12-15', days: 4 },
      { date: '2026-12-16', days: 5 },
      { date: '2026-12-17', days: 0 },
    ],
  },
  continueStudying: {
    topicId: '7a1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f',
    topicName: 'Crase',
    disciplineName: 'Língua Portuguesa',
    answeredAt: '2026-12-17T23:15:00Z',
  },
  flashcards: {
    dueToday: 20,
    reviewToday: 6,
    newToday: 14,
    reviewedToday: 0,
    returningCount: 0,
    nextReturnAt: null,
    deckSize: 55,
  },
  errorNotebook: {
    lastWeekStart: '2026-12-07',
    lastWeekEnd: '2026-12-13',
    lastWeekQuestions: 9,
    currentWeekQuestions: 0,
  },
  ranking: { position: 4, total: 21, correct: 30, answered: 44, gapToNext: 3 },
  nextMockExam: {
    status: 'pending',
    id: '8a1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f',
    name: 'Simulado 2',
    questionCount: 40,
    durationMinutes: 120,
  },
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('cards do Início', () => {
  it('mostra a meta, o que falta e o aviso da sequência (regras do Início, §3)', () => {
    render(<DailyGoalCard summary={SUMMARY} />)

    expect(screen.getByText('Faltam 8 questões para a meta')).toBeTruthy()
    expect(screen.getByText('5 dias seguidos')).toBeTruthy()
    expect(screen.getByText('Responda hoje para manter a sequência.')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Resolver questões/ }).getAttribute('href')).toBe(
      '/questions',
    )
  })

  it('mostra os últimos 7 dias, com o fogo da sequência e hoje em aberto (§3.3)', () => {
    render(<DailyGoalCard summary={SUMMARY} />)

    const days = within(screen.getByRole('list', { name: 'Últimos 7 dias' })).getAllByRole(
      'listitem',
    )

    expect(days).toHaveLength(7)
    expect(days[0].getAttribute('aria-label')).toBe('sexta-feira, 11 de dezembro: sem resposta')
    expect(days[5].getAttribute('aria-label')).toBe('quarta-feira, 16 de dezembro: 5 dias seguidos')
    expect(days[6].getAttribute('aria-label')).toBe(
      'quinta-feira, 17 de dezembro: hoje, ainda sem resposta',
    )
    expect(days[6].textContent).toBe('qui')
  })

  it('mostra onde continuar, com a hora de Brasília (§4)', () => {
    render(<ContinueCard summary={SUMMARY} />)

    expect(screen.getByText('Crase')).toBeTruthy()
    expect(screen.getByText('Hoje às 20:15')).toBeTruthy()
  })

  it('convida a começar quando não há resposta no curso', () => {
    render(<ContinueCard summary={{ ...SUMMARY, continueStudying: null }} />)

    expect(screen.getByText('Você ainda não respondeu questões deste curso.')).toBeTruthy()
  })

  it('mostra o lote do dia e o baralho, e o aviso sem flashcard (§5)', () => {
    const { rerender } = render(<FlashcardsCard summary={SUMMARY} />)
    expect(screen.getByText('Baralho do curso com 55 cards')).toBeTruthy()
    expect(screen.getByText('6 para revisar · 14 novos')).toBeTruthy()

    rerender(
      <FlashcardsCard
        summary={{
          ...SUMMARY,
          flashcards: {
            dueToday: 0,
            reviewToday: 0,
            newToday: 0,
            reviewedToday: 0,
            returningCount: 0,
            nextReturnAt: null,
            deckSize: 0,
          },
        }}
      />,
    )
    expect(screen.getByText('Este curso ainda não tem flashcards.')).toBeTruthy()

    rerender(
      <FlashcardsCard
        summary={{
          ...SUMMARY,
          flashcards: {
            dueToday: 0,
            reviewToday: 0,
            newToday: 0,
            reviewedToday: 20,
            returningCount: 0,
            nextReturnAt: null,
            deckSize: 55,
          },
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
        summary={{
          ...SUMMARY,
          flashcards: {
            dueToday: 0,
            reviewToday: 0,
            newToday: 0,
            reviewedToday: 20,
            returningCount: 2,
            nextReturnAt: at.toISOString(),
            deckSize: 55,
          },
        }}
      />,
    )
    expect(screen.getByText('Lote do dia concluído')).toBeTruthy()
    expect(screen.getByText('2 cards voltam hoje; o próximo às 14:15')).toBeTruthy()
  })

  it('mostra o caderno da semana passada e os erros desta (§6)', () => {
    render(<ErrorNotebookCard summary={SUMMARY} />)

    expect(screen.getByText('questões para revisar')).toBeTruthy()
    expect(screen.getByText('Nesta semana, nenhum erro até agora.')).toBeTruthy()
  })

  it('mostra a posição e quanto falta para subir (§7)', () => {
    render(<RankingCard summary={SUMMARY} />)

    expect(screen.getByText('4º')).toBeTruthy()
    expect(screen.getByText('Faltam 3 acertos para subir.')).toBeTruthy()
  })

  it('diz "nenhum acerto" em vez de "0 acerto"', () => {
    render(<RankingCard summary={{ ...SUMMARY, ranking: { ...SUMMARY.ranking, correct: 0 } }} />)

    expect(screen.getByText('Nenhum acerto na semana, nas questões do curso')).toBeTruthy()
  })

  it('mostra o próximo simulado e o curso sem simulado (§8)', () => {
    const { rerender } = render(<MockExamCard summary={SUMMARY} />)
    expect(screen.getByText('40 questões · 120 min')).toBeTruthy()

    rerender(<MockExamCard summary={{ ...SUMMARY, nextMockExam: { status: 'none' } }} />)
    expect(screen.getByText('Este curso ainda não tem simulado.')).toBeTruthy()
  })
})
