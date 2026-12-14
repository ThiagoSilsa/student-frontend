import { describe, expect, it } from 'vitest'

import {
  accuracyPercent,
  accuracyStatus,
  evolutionSeries,
  hasNoAnswers,
  isCurrentPeriod,
  subjectRows,
} from './performance.lib'
import type { PerformanceDiscipline } from '../types/performance.types'

const LINE = { answered: 10, correct: 7, questions: 8, pendingErrors: 1 }
const DISCIPLINES: PerformanceDiscipline[] = [
  {
    id: 'd1',
    name: 'Português',
    ...LINE,
    topics: [{ id: 't1', name: 'Crase', ...LINE }],
  },
  { id: 'd2', name: 'Constitucional', ...LINE, topics: [] },
]

describe('accuracyPercent (regras de Desempenho, §3)', () => {
  it('arredonda para inteiro e dá nulo sem resposta', () => {
    expect(accuracyPercent(2, 3)).toBe(67)
    expect(accuracyPercent(0, 5)).toBe(0)
    expect(accuracyPercent(0, 0)).toBeNull()
  })
})

describe('accuracyStatus (§4.3)', () => {
  it('não julga menos de 10 respostas', () => {
    expect(accuracyStatus({ correct: 9, answered: 9 })).toBe('few')
    expect(accuracyStatus({ correct: 0, answered: 0 })).toBe('few')
  })

  it('separa nas faixas de 70% e 50%, com as bordas para cima', () => {
    expect(accuracyStatus({ correct: 7, answered: 10 })).toBe('good')
    expect(accuracyStatus({ correct: 69, answered: 100 })).toBe('fair')
    expect(accuracyStatus({ correct: 5, answered: 10 })).toBe('fair')
    expect(accuracyStatus({ correct: 49, answered: 100 })).toBe('attention')
  })
})

describe('subjectRows (§4.1)', () => {
  it('sem disciplina, uma linha por disciplina, sem os assuntos', () => {
    const { discipline, rows } = subjectRows(DISCIPLINES, undefined)
    expect(discipline).toBeNull()
    expect(rows.map((row) => row.id)).toEqual(['d1', 'd2'])
    expect(rows[0]).not.toHaveProperty('topics')
  })

  it('com disciplina, os assuntos dela; desconhecida, volta a todas', () => {
    expect(subjectRows(DISCIPLINES, 'd1').rows.map((row) => row.id)).toEqual(['t1'])
    expect(subjectRows(DISCIPLINES, 'x').discipline).toBeNull()
  })
})

describe('evolução (§5)', () => {
  const evolution = {
    days: [
      { start: '2026-12-15', answered: 1, correct: 1 },
      { start: '2026-12-16', answered: 0, correct: 0 },
    ],
    weeks: [{ start: '2026-12-14', answered: 1, correct: 1 }],
  }

  it('escolhe a série e acha o período em andamento', () => {
    expect(evolutionSeries(evolution, 'week')).toBe(evolution.weeks)
    expect(evolutionSeries(evolution, 'day')).toBe(evolution.days)
    expect(isCurrentPeriod(evolution.days, '2026-12-16')).toBe(true)
    expect(isCurrentPeriod(evolution.days, '2026-12-15')).toBe(false)
    expect(isCurrentPeriod([], '2026-12-15')).toBe(false)
  })
})

describe('hasNoAnswers (§10)', () => {
  it('diz se o aluno ainda não respondeu', () => {
    const summary = {
      answered: 0,
      correct: 0,
      questions: 0,
      mockExams: 0,
      flashcardReviews: 0,
      summariesReviewed: 0,
    }
    expect(hasNoAnswers({ summary })).toBe(true)
    expect(hasNoAnswers({ summary: { ...summary, answered: 1 } })).toBe(false)
  })
})
