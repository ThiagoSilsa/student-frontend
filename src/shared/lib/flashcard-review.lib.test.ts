import { describe, expect, it } from 'vitest'

// Lib
import {
  FLASHCARD_FIRST_INTERVAL_DAYS,
  FLASHCARD_MAX_INTERVAL_DAYS,
  FLASHCARD_MIN_EASE,
  applyGrade,
  applyLegacyReview,
  buildDailyBatch,
  buildFlashcardStates,
  flashcardStatus,
  isFlashcardDue,
  nextIntervals,
} from './flashcard-review.lib'

// Types
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'

let sequence = 0

/** Uma revisão de antes dos quatro botões, só com "sabia" (§3.8), no instante dado (UTC). */
function review(flashcardId: string, knew: boolean, reviewedAt: string): FlashcardReview {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    flashcardId,
    knew,
    grade: null,
    reviewedAt,
  }
}

/** Uma revisão com um dos quatro botões (§5.6). */
function graded(flashcardId: string, grade: FlashcardGrade, reviewedAt: string): FlashcardReview {
  return { ...review(flashcardId, grade !== 'again', reviewedAt), grade }
}

describe('nextIntervals e applyGrade (regras de Flashcards, §3.5)', () => {
  it('no card novo, os intervalos são fixos: 1, 2, 3 e 5 dias', () => {
    expect(nextIntervals(undefined)).toEqual({ again: 1, hard: 2, good: 3, easy: 5 })
    expect(nextIntervals({ intervalDays: 1, ease: 2.5, streak: 0 })).toEqual(
      FLASHCARD_FIRST_INTERVAL_DAYS,
    )
  })

  it('depois do primeiro acerto, multiplica o intervalo pelo fator', () => {
    // I = 3, F = 2,5: Difícil max(4, 3,6) = 4; Bom max(5, 7,5) = 8; Fácil max(9, 9,75) = 10.
    expect(nextIntervals({ intervalDays: 3, ease: 2.5, streak: 1 })).toEqual({
      again: 1,
      hard: 4,
      good: 8,
      easy: 10,
    })
    expect(nextIntervals({ intervalDays: 8, ease: 2.5, streak: 2 })).toEqual({
      again: 1,
      hard: 10,
      good: 20,
      easy: 26,
    })
  })

  it('cada botão volta ao menos um dia depois do anterior, mesmo com o fator mínimo', () => {
    const intervals = nextIntervals({ intervalDays: 1, ease: FLASHCARD_MIN_EASE, streak: 3 })
    expect(intervals).toEqual({ again: 1, hard: 2, good: 3, easy: 4 })
  })

  it('não passa de 365 dias', () => {
    const intervals = nextIntervals({ intervalDays: 320, ease: 2.5, streak: 6 })
    expect(intervals.hard).toBe(FLASHCARD_MAX_INTERVAL_DAYS)
    expect(intervals.easy).toBe(FLASHCARD_MAX_INTERVAL_DAYS)
  })

  it('ajusta o fator: Errei −0,20, Difícil −0,15, Bom igual, Fácil +0,15', () => {
    const start = { intervalDays: 8, ease: 2.5, streak: 2 }
    expect(applyGrade(start, 'again')).toEqual({ intervalDays: 1, ease: 2.3, streak: 0 })
    expect(applyGrade(start, 'hard')).toEqual({ intervalDays: 10, ease: 2.35, streak: 3 })
    expect(applyGrade(start, 'good')).toEqual({ intervalDays: 20, ease: 2.5, streak: 3 })
    expect(applyGrade(start, 'easy')).toEqual({ intervalDays: 26, ease: 2.65, streak: 3 })
  })

  it('o fator nunca fica abaixo de 1,3', () => {
    let schedule = applyGrade(undefined, 'again')
    for (let index = 0; index < 10; index += 1) schedule = applyGrade(schedule, 'again')
    expect(schedule.ease).toBe(FLASHCARD_MIN_EASE)
    expect(applyGrade({ intervalDays: 5, ease: 1.4, streak: 1 }, 'hard').ease).toBe(1.3)
  })

  it('o card novo começa no fator 2,5', () => {
    expect(applyGrade(undefined, 'good')).toEqual({ intervalDays: 3, ease: 2.5, streak: 1 })
    expect(applyGrade(undefined, 'again')).toEqual({ intervalDays: 1, ease: 2.3, streak: 0 })
  })
})

describe('applyLegacyReview (revisões de antes dos quatro botões, §3.8)', () => {
  it('"sabia" leva à caixa seguinte: 1, 3, 7, 14 e 30 dias, e para em 30', () => {
    let schedule = applyLegacyReview(undefined, true)
    const seen = [schedule.intervalDays]
    for (let index = 0; index < 5; index += 1) {
      schedule = applyLegacyReview(schedule, true)
      seen.push(schedule.intervalDays)
    }
    expect(seen).toEqual([1, 3, 7, 14, 30, 30])
    expect(schedule.ease).toBe(2.5)
    expect(schedule.streak).toBe(6)
  })

  it('"não sabia" volta a 1 dia, recomeça e não mexe no fator', () => {
    expect(applyLegacyReview({ intervalDays: 14, ease: 2.2, streak: 4 }, false)).toEqual({
      intervalDays: 1,
      ease: 2.2,
      streak: 0,
    })
  })

  it('depois de um intervalo que não é de caixa, vai para a caixa acima dele', () => {
    expect(applyLegacyReview({ intervalDays: 8, ease: 2.5, streak: 2 }, true).intervalDays).toBe(14)
  })
})

describe('buildFlashcardStates (§3.5, §3.6 e §3.8)', () => {
  it('as revisões antigas mantêm o dia de volta das caixas', () => {
    const states = buildFlashcardStates([
      review('a', true, '2026-12-01T12:00:00.000Z'),
      review('a', true, '2026-12-02T12:00:00.000Z'),
      review('a', true, '2026-12-05T12:00:00.000Z'),
      review('b', true, '2026-12-01T12:00:00.000Z'),
      review('b', false, '2026-12-02T12:00:00.000Z'),
    ])
    expect(states.get('a')).toEqual({
      intervalDays: 7,
      ease: 2.5,
      streak: 3,
      lastReviewedOn: '2026-12-05',
      dueOn: '2026-12-12',
    })
    expect(states.get('b')).toMatchObject({ intervalDays: 1, streak: 0, dueOn: '2026-12-03' })
    expect(states.has('c')).toBe(false)
  })

  it('os quatro botões seguem o SM-2 a partir do estado das antigas', () => {
    const states = buildFlashcardStates([
      // Antiga: caixa 1, intervalo 1.
      review('a', true, '2026-12-01T12:00:00.000Z'),
      // Bom: I = 1, F = 2,5 → max(Difícil 2 + 1, 2,5) = 3.
      graded('a', 'good', '2026-12-02T12:00:00.000Z'),
      graded('b', 'good', '2026-12-01T12:00:00.000Z'),
      graded('b', 'good', '2026-12-04T12:00:00.000Z'),
      graded('b', 'hard', '2026-12-12T12:00:00.000Z'),
    ])
    expect(states.get('a')).toMatchObject({ intervalDays: 3, dueOn: '2026-12-05' })
    // b: 3 dias, depois 8, depois Difícil max(9, 9,6) = 10, com o fator 2,35.
    expect(states.get('b')).toEqual({
      intervalDays: 10,
      ease: 2.35,
      streak: 3,
      lastReviewedOn: '2026-12-12',
      dueOn: '2026-12-22',
    })
  })

  it('Errei volta o card para amanhã, e ele recomeça', () => {
    const states = buildFlashcardStates([
      graded('a', 'easy', '2026-12-01T12:00:00.000Z'),
      graded('a', 'again', '2026-12-06T12:00:00.000Z'),
    ])
    expect(states.get('a')).toMatchObject({ intervalDays: 1, streak: 0, dueOn: '2026-12-07' })
    expect(nextIntervals(states.get('a'))).toEqual(FLASHCARD_FIRST_INTERVAL_DAYS)
  })

  it('lê o histórico na ordem do tempo, mesmo fora de ordem', () => {
    const states = buildFlashcardStates([
      review('a', false, '2026-12-03T12:00:00.000Z'),
      review('a', true, '2026-12-01T12:00:00.000Z'),
    ])
    expect(states.get('a')?.intervalDays).toBe(1)
    expect(states.get('a')?.streak).toBe(0)
  })

  it('conta o dia em Brasília: 23h de domingo é domingo', () => {
    const states = buildFlashcardStates([review('a', true, '2026-12-14T02:30:00.000Z')])
    expect(states.get('a')?.lastReviewedOn).toBe('2026-12-13')
  })

  it('sem revisão, nenhum estado', () => {
    expect(buildFlashcardStates([]).size).toBe(0)
  })
})

describe('flashcardStatus e isFlashcardDue (§3.6 e §3.7)', () => {
  const base = { ease: 2.5, streak: 2, lastReviewedOn: '2026-12-01' }

  it('novo, aprendendo (abaixo de 14 dias) e dominado (14 ou mais)', () => {
    expect(flashcardStatus(undefined)).toBe('new')
    const learning = { ...base, intervalDays: 13, dueOn: '2026-12-14' }
    const mastered = { ...base, intervalDays: 14, dueOn: '2026-12-15' }
    expect(flashcardStatus(learning)).toBe('learning')
    expect(flashcardStatus(mastered)).toBe('mastered')
  })

  it('vence no dia da volta e depois; o novo não vence', () => {
    const state = { ...base, intervalDays: 1, dueOn: '2026-12-02' }
    expect(isFlashcardDue(state, '2026-12-01')).toBe(false)
    expect(isFlashcardDue(state, '2026-12-02')).toBe(true)
    expect(isFlashcardDue(state, '2026-12-20')).toBe(true)
    expect(isFlashcardDue(undefined, '2026-12-20')).toBe(false)
  })
})

describe('buildDailyBatch (§4.5 e §4.6)', () => {
  const deck = ['a', 'b', 'c', 'd', 'e', 'f']

  it('põe os vencidos do mais atrasado antes dos novos', () => {
    const reviews = [
      // Revisões antigas (§3.8). c: caixa 1 no dia 10, volta no 11.
      review('c', false, '2026-12-10T12:00:00.000Z'),
      // a: caixa 1 no dia 12, volta no 13.
      review('a', true, '2026-12-12T12:00:00.000Z'),
      // b: caixa 2 no dia 13, volta no 16: não vence hoje.
      review('b', true, '2026-12-12T13:00:00.000Z'),
      review('b', true, '2026-12-13T12:00:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 2 })
    expect(batch).toEqual({
      cardIds: ['c', 'a', 'd', 'e'],
      dueCount: 2,
      newCount: 2,
      reviewedToday: 0,
      newStartedToday: 0,
    })
  })

  it('os vencidos não têm teto: o limite é só dos novos', () => {
    const reviews = ['a', 'b', 'c', 'd'].map((id, index) =>
      review(id, true, `2026-12-1${index}T12:00:00.000Z`),
    )
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-20', perDay: 1 })
    expect(batch.cardIds).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(batch).toMatchObject({ dueCount: 4, newCount: 1 })
    expect(buildDailyBatch({ deck, reviews, today: '2026-12-20', perDay: 0 }).cardIds).toEqual([
      'a',
      'b',
      'c',
      'd',
    ])
  })

  it('no mesmo dia de volta, segue a ordem do baralho', () => {
    const reviews = [
      review('e', true, '2026-12-13T12:00:00.000Z'),
      review('b', true, '2026-12-13T13:00:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 0 })
    expect(batch.cardIds).toEqual(['b', 'e'])
  })

  it('desconta do limite os novos vistos hoje; revisar um card antigo hoje não desconta', () => {
    const reviews = [
      // a e b: novos, vistos hoje pela primeira vez.
      graded('a', 'good', '2026-12-14T12:00:00.000Z'),
      graded('b', 'again', '2026-12-14T12:10:00.000Z'),
      // c: visto antes, revisado hoje.
      review('c', true, '2026-12-10T12:00:00.000Z'),
      graded('c', 'good', '2026-12-14T12:20:00.000Z'),
      // Um card de outro baralho não conta.
      graded('z', 'good', '2026-12-14T12:15:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 3 })
    expect(batch).toEqual({
      cardIds: ['d'],
      dueCount: 0,
      newCount: 1,
      reviewedToday: 3,
      newStartedToday: 2,
    })
  })

  it('lote concluído quando não há vencido e o limite de novos foi alcançado', () => {
    const reviews = deck.map((id, index) => graded(id, 'good', `2026-12-14T1${index}:00:00.000Z`))
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 5 })
    expect(batch).toMatchObject({ cardIds: [], reviewedToday: 6, newStartedToday: 6 })
  })

  it('o card errado hoje volta amanhã, e não no lote de hoje', () => {
    const reviews = [graded('a', 'again', '2026-12-14T12:00:00.000Z')]
    expect(buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 1 }).cardIds).toEqual([])
    expect(
      buildDailyBatch({ deck, reviews, today: '2026-12-15', perDay: 1 }).cardIds.slice(0, 2),
    ).toEqual(['a', 'b'])
  })

  it('baralho vazio, ou limite zero sem vencido, dá lote vazio', () => {
    expect(buildDailyBatch({ deck: [], reviews: [], today: '2026-12-14', perDay: 20 })).toEqual({
      cardIds: [],
      dueCount: 0,
      newCount: 0,
      reviewedToday: 0,
      newStartedToday: 0,
    })
    expect(buildDailyBatch({ deck, reviews: [], today: '2026-12-14', perDay: 0 }).cardIds).toEqual(
      [],
    )
  })

  it('sem revisão, o lote é o começo do baralho', () => {
    expect(buildDailyBatch({ deck, reviews: [], today: '2026-12-14', perDay: 20 }).cardIds).toEqual(
      deck,
    )
  })
})
