import { describe, expect, it } from 'vitest'

import {
  RANKING_PAST_WEEKS,
  accuracyOf,
  compareScores,
  gapToNextOf,
  positionAmong,
  rankScores,
  rankingDisplayName,
  rankingWeeks,
  resolveRankingWeek,
  weekClosesAt,
  weeklyScoreOf,
} from './weekly-ranking.lib'
import type { QuestionAnswer } from '../types/student-activity.types'

const Q1 = '11111111-1111-4111-8111-111111111111'
const Q2 = '22222222-2222-4222-8222-222222222222'
const OUT = '33333333-3333-4333-8333-333333333333'

function answer(questionId: string, answeredAt: string, correct: boolean): QuestionAnswer {
  return {
    id: `${questionId.slice(0, 8)}-0000-4000-8000-${answeredAt.replace(/\D/g, '').slice(0, 12)}`,
    questionId,
    choiceIndex: 0,
    correct,
    answeredAt,
    origin: 'questions',
    notebookId: null,
  }
}

describe('accuracyOf (regras de Ranking, §3.2)', () => {
  it('divide acertos por respostas e dá zero sem resposta', () => {
    expect(accuracyOf({ correct: 3, answered: 4 })).toBe(0.75)
    expect(accuracyOf({ correct: 0, answered: 0 })).toBe(0)
  })
})

describe('compareScores (§3.1 e §3.2)', () => {
  it('põe mais acertos na frente', () => {
    expect(compareScores({ correct: 5, answered: 20 }, { correct: 4, answered: 4 })).toBeLessThan(0)
  })

  it('no empate em acertos, a maior taxa (menos respostas) vem antes', () => {
    expect(compareScores({ correct: 5, answered: 6 }, { correct: 5, answered: 9 })).toBeLessThan(0)
    expect(compareScores({ correct: 5, answered: 9 }, { correct: 5, answered: 6 })).toBeGreaterThan(
      0,
    )
  })

  it('empata com os mesmos acertos e respostas, e sem acerto', () => {
    expect(compareScores({ correct: 5, answered: 9 }, { correct: 5, answered: 9 })).toBe(0)
    expect(compareScores({ correct: 0, answered: 0 }, { correct: 0, answered: 7 })).toBe(0)
  })
})

describe('rankScores (§3.3)', () => {
  it('divide a posição no empate e pula a seguinte', () => {
    const ranked = rankScores(
      [
        { name: 'C', correct: 10, answered: 20 },
        { name: 'A', correct: 30, answered: 40 },
        { name: 'D', correct: 5, answered: 5 },
        { name: 'B', correct: 10, answered: 20 },
      ],
      (a, b) => a.name.localeCompare(b.name),
    )
    expect(ranked.map((row) => [row.name, row.position])).toEqual([
      ['A', 1],
      ['B', 2],
      ['C', 2],
      ['D', 4],
    ])
  })

  it('devolve lista vazia sem placar', () => {
    expect(rankScores([])).toEqual([])
  })
})

describe('positionAmong e gapToNextOf (§3.3 e §3.4)', () => {
  it('conta só os que estão na frente e diz quanto falta', () => {
    const others = [
      { correct: 20, answered: 25 },
      { correct: 12, answered: 30 },
      { correct: 8, answered: 8 },
    ]
    expect(positionAmong(others, { correct: 10, answered: 12 })).toEqual({
      position: 3,
      total: 4,
      gapToNext: 2,
    })
  })

  it('primeiro lugar não tem quanto falta; empate divide a posição', () => {
    expect(positionAmong([{ correct: 5, answered: 9 }], { correct: 9, answered: 9 })).toEqual({
      position: 1,
      total: 2,
      gapToNext: null,
    })
    expect(positionAmong([{ correct: 5, answered: 9 }], { correct: 5, answered: 9 }).position).toBe(
      1,
    )
  })

  it('quem está na frente só pela taxa pede 1 acerto', () => {
    expect(gapToNextOf([{ correct: 5, answered: 5 }], { correct: 5, answered: 9 })).toBe(1)
    expect(gapToNextOf([], { correct: 5, answered: 9 })).toBeNull()
  })
})

describe('weeklyScoreOf (§2.2 e §3.1)', () => {
  // 2026-12-07 é segunda; a semana vai até domingo 13/12, 23h59 em Brasília (14/12 02:59 UTC).
  const answers = [
    answer(Q1, '2026-12-07T02:59:00.000Z', true), // domingo 06/12 em Brasília: fora
    answer(Q1, '2026-12-07T03:00:00.000Z', true), // segunda 0h: dentro
    answer(Q1, '2026-12-08T12:00:00.000Z', false), // repetida: conta de novo
    answer(Q2, '2026-12-14T02:59:59.000Z', true), // domingo 23h59: dentro
    answer(Q2, '2026-12-14T03:00:00.000Z', true), // segunda seguinte: fora
    answer(OUT, '2026-12-09T12:00:00.000Z', true), // fora do curso
  ]
  const courseQuestionIds = new Set([Q1, Q2])

  it('conta as respostas da semana, nas questões do curso, também as repetidas', () => {
    expect(
      weeklyScoreOf({
        answers,
        courseQuestionIds,
        weekStart: '2026-12-07',
        until: new Date('2026-12-20T00:00:00.000Z'),
      }),
    ).toEqual({ correct: 2, answered: 3 })
  })

  it('na semana em andamento, para no instante de agora', () => {
    expect(
      weeklyScoreOf({
        answers,
        courseQuestionIds,
        weekStart: '2026-12-07',
        until: new Date('2026-12-08T12:00:00.000Z'),
      }),
    ).toEqual({ correct: 1, answered: 2 })
  })

  it('sem resposta, o placar é zero', () => {
    expect(
      weeklyScoreOf({ answers: [], courseQuestionIds, weekStart: '2026-12-07', until: new Date() }),
    ).toEqual({ correct: 0, answered: 0 })
  })
})

describe('semanas (§4.1 e §4.3)', () => {
  const now = new Date('2026-12-16T15:00:00.000Z') // quarta 16/12

  it('lista a semana em andamento e as doze anteriores', () => {
    const weeks = rankingWeeks(now)
    expect(RANKING_PAST_WEEKS).toBe(12)
    expect(weeks).toHaveLength(13)
    expect(weeks[0]).toBe('2026-12-14')
    expect(weeks[1]).toBe('2026-12-07')
    expect(weeks.at(-1)).toBe('2026-09-21')
  })

  it('aceita uma semana da lista e troca o resto pela em andamento', () => {
    expect(resolveRankingWeek('2026-12-07', now)).toBe('2026-12-07')
    expect(resolveRankingWeek('2026-09-21', now)).toBe('2026-09-21')
    expect(resolveRankingWeek('2026-12-08', now)).toBe('2026-12-14')
    expect(resolveRankingWeek('2026-09-14', now)).toBe('2026-12-14')
    expect(resolveRankingWeek(null, now)).toBe('2026-12-14')
  })

  it('fecha na segunda seguinte, 0h de Brasília', () => {
    expect(weekClosesAt('2026-12-07')).toBe('2026-12-14T03:00:00.000Z')
  })
})

describe('rankingDisplayName (§5.3)', () => {
  it('mostra o primeiro nome e a inicial do último sobrenome', () => {
    expect(rankingDisplayName('Ana Paula de Souza')).toBe('Ana S.')
    expect(rankingDisplayName('  bruno   lima ')).toBe('bruno L.')
    expect(rankingDisplayName('Caio')).toBe('Caio')
    expect(rankingDisplayName('   ')).toBe('')
  })
})
