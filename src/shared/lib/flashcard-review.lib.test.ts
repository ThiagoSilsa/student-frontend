import { describe, expect, it } from 'vitest'

// Lib
import {
  FLASHCARD_BOX_INTERVAL_DAYS,
  buildDailyBatch,
  buildFlashcardStates,
  flashcardStatus,
  isFlashcardDue,
} from './flashcard-review.lib'

// Types
import type { FlashcardReview } from '#/shared/types/student-activity.types'

let sequence = 0

/** Uma revisão no instante dado (UTC). */
function review(flashcardId: string, knew: boolean, reviewedAt: string): FlashcardReview {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    flashcardId,
    knew,
    reviewedAt,
  }
}

describe('buildFlashcardStates (regras de Flashcards, §3.2 e §3.3)', () => {
  it('sobe uma caixa a cada "sabia" e volta à 1 com "não sabia"', () => {
    const states = buildFlashcardStates([
      review('a', true, '2026-12-01T12:00:00.000Z'),
      review('a', true, '2026-12-02T12:00:00.000Z'),
      review('a', true, '2026-12-05T12:00:00.000Z'),
      review('b', true, '2026-12-01T12:00:00.000Z'),
      review('b', false, '2026-12-02T12:00:00.000Z'),
    ])
    expect(states.get('a')).toEqual({ box: 3, lastReviewedOn: '2026-12-05', dueOn: '2026-12-12' })
    expect(states.get('b')).toEqual({ box: 1, lastReviewedOn: '2026-12-02', dueOn: '2026-12-03' })
    expect(states.has('c')).toBe(false)
  })

  it('para na caixa 5, que volta em 30 dias', () => {
    const reviews = Array.from({ length: 7 }, (_, day) =>
      review('a', true, `2026-11-${String(day + 1).padStart(2, '0')}T12:00:00.000Z`),
    )
    const state = buildFlashcardStates(reviews).get('a')
    expect(state?.box).toBe(5)
    expect(state?.dueOn).toBe('2026-12-07')
    expect(FLASHCARD_BOX_INTERVAL_DAYS).toEqual([1, 3, 7, 14, 30])
  })

  it('lê o histórico na ordem do tempo, mesmo fora de ordem', () => {
    const states = buildFlashcardStates([
      review('a', false, '2026-12-03T12:00:00.000Z'),
      review('a', true, '2026-12-01T12:00:00.000Z'),
    ])
    expect(states.get('a')?.box).toBe(1)
  })

  it('conta o dia em Brasília: 23h de domingo é domingo', () => {
    const states = buildFlashcardStates([review('a', true, '2026-12-14T02:30:00.000Z')])
    expect(states.get('a')?.lastReviewedOn).toBe('2026-12-13')
  })

  it('sem revisão, nenhum estado', () => {
    expect(buildFlashcardStates([]).size).toBe(0)
  })
})

describe('flashcardStatus e isFlashcardDue (§3.3 e §3.4)', () => {
  it('novo, aprendendo (1 a 3) e dominado (4 e 5)', () => {
    expect(flashcardStatus(undefined)).toBe('new')
    expect(flashcardStatus({ box: 3, lastReviewedOn: '2026-12-01', dueOn: '2026-12-08' })).toBe(
      'learning',
    )
    expect(flashcardStatus({ box: 4, lastReviewedOn: '2026-12-01', dueOn: '2026-12-15' })).toBe(
      'mastered',
    )
  })

  it('vence no dia da volta e depois; o novo não vence', () => {
    const state = { box: 1, lastReviewedOn: '2026-12-01', dueOn: '2026-12-02' }
    expect(isFlashcardDue(state, '2026-12-01')).toBe(false)
    expect(isFlashcardDue(state, '2026-12-02')).toBe(true)
    expect(isFlashcardDue(state, '2026-12-20')).toBe(true)
    expect(isFlashcardDue(undefined, '2026-12-20')).toBe(false)
  })
})

describe('buildDailyBatch (§4)', () => {
  const deck = ['a', 'b', 'c', 'd', 'e', 'f']

  it('põe os vencidos do mais atrasado antes dos novos, até o limite', () => {
    const reviews = [
      // c: caixa 1 no dia 10, volta no 11.
      review('c', false, '2026-12-10T12:00:00.000Z'),
      // a: caixa 1 no dia 12, volta no 13.
      review('a', true, '2026-12-12T12:00:00.000Z'),
      // b: caixa 2 no dia 13, volta no 16: não vence hoje.
      review('b', true, '2026-12-12T13:00:00.000Z'),
      review('b', true, '2026-12-13T12:00:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 4 })
    expect(batch).toEqual({ cardIds: ['c', 'a', 'd', 'e'], reviewedToday: 0 })
  })

  it('no mesmo dia de volta, segue a ordem do baralho', () => {
    const reviews = [
      review('e', true, '2026-12-13T12:00:00.000Z'),
      review('b', true, '2026-12-13T13:00:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 2 })
    expect(batch.cardIds).toEqual(['b', 'e'])
  })

  it('desconta os cards do baralho revisados hoje, por qualquer caminho', () => {
    const reviews = [
      review('a', true, '2026-12-14T12:00:00.000Z'),
      review('a', false, '2026-12-14T12:05:00.000Z'),
      review('b', true, '2026-12-14T12:10:00.000Z'),
      // Um card de outro baralho não conta.
      review('z', true, '2026-12-14T12:15:00.000Z'),
    ]
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 3 })
    expect(batch).toEqual({ cardIds: ['c'], reviewedToday: 2 })
  })

  it('lote concluído quando o limite foi alcançado', () => {
    const reviews = deck.map((id, index) => review(id, true, `2026-12-14T1${index}:00:00.000Z`))
    const batch = buildDailyBatch({ deck, reviews, today: '2026-12-14', perDay: 5 })
    expect(batch).toEqual({ cardIds: [], reviewedToday: 6 })
  })

  it('baralho vazio, ou limite zero, dá lote vazio', () => {
    expect(buildDailyBatch({ deck: [], reviews: [], today: '2026-12-14', perDay: 20 })).toEqual({
      cardIds: [],
      reviewedToday: 0,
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
