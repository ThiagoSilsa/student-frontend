import { describe, expect, it } from 'vitest'

// Lib
import {
  FLASHCARD_FIRST_INTERVAL_DAYS,
  FLASHCARD_MAX_INTERVAL_DAYS,
  FLASHCARD_MIN_EASE,
  applyDayGrade,
  applyGrade,
  applyLegacyReview,
  applyReview,
  buildDailyBatch,
  buildFlashcardStates,
  dueOf,
  flashcardStatus,
  isFlashcardDue,
  isFlashcardReturning,
  isLearning,
  nextIntervalDays,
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
    learningSteps: false,
    reviewedAt,
  }
}

/** Uma revisão com um dos quatro botões, gravada antes da D43 (sem `learningSteps`). */
function graded(flashcardId: string, grade: FlashcardGrade, reviewedAt: string): FlashcardReview {
  return { ...review(flashcardId, grade !== 'again', reviewedAt), grade }
}

/** Uma revisão com um dos quatro botões, na regra dos passos em minutos (§3.9). */
function stepped(flashcardId: string, grade: FlashcardGrade, reviewedAt: string): FlashcardReview {
  return { ...graded(flashcardId, grade, reviewedAt), learningSteps: true }
}

/** Meio-dia de Brasília (15h UTC) do dia. */
function noon(day: string): Date {
  return new Date(`${day}T15:00:00.000Z`)
}

/** Um agendamento sem passo em minutos. */
function inDays(intervalDays: number, ease: number, streak: number) {
  return { intervalDays, ease, streak, stepMinutes: null }
}

describe('nextIntervalDays e applyDayGrade (a parte em dias, §3.5)', () => {
  it('no card novo, os intervalos são fixos: 1, 2, 3 e 5 dias', () => {
    expect(nextIntervalDays(undefined)).toEqual({ again: 1, hard: 2, good: 3, easy: 5 })
    expect(nextIntervalDays(inDays(1, 2.5, 0))).toEqual(FLASHCARD_FIRST_INTERVAL_DAYS)
  })

  it('depois do primeiro acerto, multiplica o intervalo pelo fator', () => {
    // I = 3, F = 2,5: Difícil max(4, 3,6) = 4; Bom max(5, 7,5) = 8; Fácil max(9, 9,75) = 10.
    expect(nextIntervalDays(inDays(3, 2.5, 1))).toEqual({
      again: 1,
      hard: 4,
      good: 8,
      easy: 10,
    })
    expect(nextIntervalDays(inDays(8, 2.5, 2))).toEqual({
      again: 1,
      hard: 10,
      good: 20,
      easy: 26,
    })
  })

  it('cada botão volta ao menos um dia depois do anterior, mesmo com o fator mínimo', () => {
    const intervals = nextIntervalDays(inDays(1, FLASHCARD_MIN_EASE, 3))
    expect(intervals).toEqual({ again: 1, hard: 2, good: 3, easy: 4 })
  })

  it('não passa de 365 dias', () => {
    const intervals = nextIntervalDays(inDays(320, 2.5, 6))
    expect(intervals.hard).toBe(FLASHCARD_MAX_INTERVAL_DAYS)
    expect(intervals.easy).toBe(FLASHCARD_MAX_INTERVAL_DAYS)
  })

  it('ajusta o fator: Errei −0,20, Difícil −0,15, Bom igual, Fácil +0,15', () => {
    const start = inDays(8, 2.5, 2)
    expect(applyDayGrade(start, 'again')).toEqual(inDays(1, 2.3, 0))
    expect(applyDayGrade(start, 'hard')).toEqual(inDays(10, 2.35, 3))
    expect(applyDayGrade(start, 'good')).toEqual(inDays(20, 2.5, 3))
    expect(applyDayGrade(start, 'easy')).toEqual(inDays(26, 2.65, 3))
  })

  it('o fator nunca fica abaixo de 1,3', () => {
    let schedule = applyDayGrade(undefined, 'again')
    for (let index = 0; index < 10; index += 1) schedule = applyDayGrade(schedule, 'again')
    expect(schedule.ease).toBe(FLASHCARD_MIN_EASE)
    expect(applyDayGrade(inDays(5, 1.4, 1), 'hard').ease).toBe(1.3)
  })

  it('o card novo começa no fator 2,5', () => {
    expect(applyDayGrade(undefined, 'good')).toEqual(inDays(3, 2.5, 1))
    expect(applyDayGrade(undefined, 'again')).toEqual(inDays(1, 2.3, 0))
  })
})

describe('nextIntervals e applyGrade (os passos em minutos, §3.9; D43)', () => {
  it('no card em aprendizado: Errei 15 min, Difícil 25 min, Bom 3 dias, Fácil 5 dias', () => {
    const learning = {
      again: { unit: 'minutes', value: 15 },
      hard: { unit: 'minutes', value: 25 },
      good: { unit: 'days', value: 3 },
      easy: { unit: 'days', value: 5 },
    }
    expect(nextIntervals(undefined)).toEqual(learning)
    expect(nextIntervals({ intervalDays: 0, ease: 2.3, streak: 0, stepMinutes: 15 })).toEqual(
      learning,
    )
    // Um card errado pela regra de antes (1 dia, zero acertos) também está em aprendizado.
    expect(nextIntervals(inDays(1, 2.3, 0))).toEqual(learning)
  })

  it('no card em revisão: Errei 15 min, e os outros pelo SM-2 em dias', () => {
    expect(nextIntervals(inDays(8, 2.5, 2))).toEqual({
      again: { unit: 'minutes', value: 15 },
      hard: { unit: 'days', value: 10 },
      good: { unit: 'days', value: 20 },
      easy: { unit: 'days', value: 26 },
    })
  })

  it('Errei e Difícil em aprendizado voltam em minutos, sem mudar o fator nem sair do aprendizado', () => {
    expect(applyGrade(undefined, 'again')).toEqual({
      intervalDays: 0,
      ease: 2.5,
      streak: 0,
      stepMinutes: 15,
    })
    const afterAgain = applyGrade(undefined, 'again')
    expect(applyGrade(afterAgain, 'hard')).toEqual({
      intervalDays: 0,
      ease: 2.5,
      streak: 0,
      stepMinutes: 25,
    })
    expect(isLearning(applyGrade(afterAgain, 'hard'))).toBe(true)
  })

  it('Bom e Fácil em aprendizado levam a 3 e 5 dias, e o card sai do aprendizado', () => {
    const afterHard = applyGrade(undefined, 'hard')
    expect(applyGrade(afterHard, 'good')).toEqual(inDays(3, 2.5, 1))
    expect(applyGrade(afterHard, 'easy')).toEqual(inDays(5, 2.65, 1))
    expect(isLearning(applyGrade(afterHard, 'good'))).toBe(false)
  })

  it('Errei num card em revisão volta em 15 min, tira 0,20 do fator e recomeça a escada', () => {
    const lapsed = applyGrade(inDays(20, 2.5, 3), 'again')
    expect(lapsed).toEqual({ intervalDays: 0, ease: 2.3, streak: 0, stepMinutes: 15 })
    // Na volta, Bom recomeça em 3 dias, e depois multiplica pelo fator novo.
    const relearned = applyGrade(lapsed, 'good')
    expect(relearned).toEqual(inDays(3, 2.3, 1))
    expect(applyGrade(relearned, 'good').intervalDays).toBe(7)
  })

  it('num card em revisão, Difícil, Bom e Fácil seguem o §3.5', () => {
    const start = inDays(8, 2.5, 2)
    expect(applyGrade(start, 'hard')).toEqual(applyDayGrade(start, 'hard'))
    expect(applyGrade(start, 'good')).toEqual(applyDayGrade(start, 'good'))
    expect(applyGrade(start, 'easy')).toEqual(applyDayGrade(start, 'easy'))
  })

  it('errar várias vezes em aprendizado não derruba o fator; em revisão, para em 1,3', () => {
    let schedule = applyGrade(undefined, 'again')
    for (let index = 0; index < 10; index += 1) schedule = applyGrade(schedule, 'again')
    expect(schedule.ease).toBe(2.5)
    expect(applyGrade(inDays(5, 1.4, 1), 'again').ease).toBe(FLASHCARD_MIN_EASE)
  })
})

describe('applyReview (todas as revisões pela regra nova, §3.12)', () => {
  it('com botão, os passos em minutos, com ou sem learningSteps; sem botão, as caixas', () => {
    const hardStep = { intervalDays: 0, ease: 2.5, streak: 0, stepMinutes: 25 }
    expect(applyReview(undefined, { grade: 'hard', knew: true })).toEqual(hardStep)
    expect(applyReview(undefined, { grade: 'again', knew: false })).toEqual({
      ...hardStep,
      stepMinutes: 15,
    })
    expect(applyReview(undefined, { grade: 'good', knew: true })).toEqual(inDays(3, 2.5, 1))
    // "não sabia" é o Errei da regra nova; "sabia", a caixa seguinte.
    expect(applyReview(undefined, { grade: null, knew: false })).toEqual({
      ...hardStep,
      stepMinutes: 15,
    })
    expect(applyReview(undefined, { grade: null, knew: true })).toEqual(inDays(1, 2.5, 1))
  })

  it('é determinística: a mesma sequência dá o mesmo estado, gravada antes ou depois da D43', () => {
    const answers: [FlashcardGrade, string][] = [
      ['again', '2026-12-01T20:00:00.000Z'],
      ['hard', '2026-12-01T20:15:00.000Z'],
      ['good', '2026-12-01T20:40:00.000Z'],
      ['good', '2026-12-04T20:00:00.000Z'],
      ['again', '2026-12-12T20:00:00.000Z'],
    ]
    const before = buildFlashcardStates(answers.map(([grade, at]) => graded('a', grade, at)))
    const after = buildFlashcardStates(answers.map(([grade, at]) => stepped('a', grade, at)))

    expect(before.get('a')).toEqual(after.get('a'))
    // Bom em aprendizado: 3 dias; Bom em revisão: 3 × 2,5 → 8; Errei: 15 minutos, fator −0,20.
    expect(before.get('a')).toMatchObject({
      intervalDays: 0,
      stepMinutes: 15,
      ease: 2.3,
      streak: 0,
      dueAt: '2026-12-12T20:15:00.000Z',
    })
  })
})

describe('dueOf (§3.6 e §3.10)', () => {
  it('o passo em minutos vence na hora; o intervalo em dias, às 0h de Brasília do dia', () => {
    expect(
      dueOf({ intervalDays: 0, ease: 2.5, streak: 0, stepMinutes: 15 }, '2026-12-14T17:00:00.000Z'),
    ).toEqual({ dueAt: '2026-12-14T17:15:00.000Z', dueOn: '2026-12-14' })
    expect(dueOf(inDays(3, 2.5, 1), '2026-12-14T17:00:00.000Z')).toEqual({
      dueAt: '2026-12-17T03:00:00.000Z',
      dueOn: '2026-12-17',
    })
  })

  it('o passo que passa da meia-noite de Brasília vence no dia seguinte', () => {
    expect(
      dueOf({ intervalDays: 0, ease: 2.5, streak: 0, stepMinutes: 25 }, '2026-12-15T02:50:00.000Z'),
    ).toEqual({ dueAt: '2026-12-15T03:15:00.000Z', dueOn: '2026-12-15' })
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

  it('"não sabia" é o Errei da regra nova: 15 minutos, recomeça e não mexe no fator (§3.12)', () => {
    expect(applyLegacyReview(inDays(14, 2.2, 4), false)).toEqual({
      intervalDays: 0,
      ease: 2.2,
      streak: 0,
      stepMinutes: 15,
    })
  })

  it('depois de um intervalo que não é de caixa, vai para a caixa acima dele', () => {
    expect(applyLegacyReview(inDays(8, 2.5, 2), true).intervalDays).toBe(14)
  })
})

describe('buildFlashcardStates (§3.5, §3.6 e §3.8)', () => {
  it('as revisões antigas: "sabia" nas caixas, "não sabia" em 15 minutos (§3.8 e §3.12)', () => {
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
      stepMinutes: null,
      lastReviewedAt: '2026-12-05T12:00:00.000Z',
      lastReviewedOn: '2026-12-05',
      dueAt: '2026-12-12T03:00:00.000Z',
      dueOn: '2026-12-12',
    })
    expect(states.get('b')).toMatchObject({
      intervalDays: 0,
      streak: 0,
      stepMinutes: 15,
      dueAt: '2026-12-02T12:15:00.000Z',
      dueOn: '2026-12-02',
    })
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
    expect(states.get('b')).toMatchObject({
      intervalDays: 10,
      ease: 2.35,
      streak: 3,
      lastReviewedOn: '2026-12-12',
      dueOn: '2026-12-22',
    })
  })

  it('o Errei de antes da D43 passa a voltar em 15 minutos, e ele recomeça (§3.12)', () => {
    const states = buildFlashcardStates([
      graded('a', 'easy', '2026-12-01T12:00:00.000Z'),
      graded('a', 'again', '2026-12-06T12:00:00.000Z'),
    ])
    expect(states.get('a')).toMatchObject({
      intervalDays: 0,
      stepMinutes: 15,
      streak: 0,
      ease: 2.45,
      dueAt: '2026-12-06T12:15:00.000Z',
      dueOn: '2026-12-06',
    })
    expect(nextIntervalDays(states.get('a'))).toEqual(FLASHCARD_FIRST_INTERVAL_DAYS)
  })

  it('o Errei de depois da D43 volta em 15 minutos, e a volta com Bom recomeça em 3 dias (§3.9)', () => {
    const states = buildFlashcardStates([
      graded('a', 'good', '2026-12-01T12:00:00.000Z'),
      stepped('a', 'again', '2026-12-04T17:00:00.000Z'),
    ])
    expect(states.get('a')).toMatchObject({
      intervalDays: 0,
      stepMinutes: 15,
      ease: 2.3,
      dueAt: '2026-12-04T17:15:00.000Z',
      dueOn: '2026-12-04',
    })
    const relearned = buildFlashcardStates([
      graded('a', 'good', '2026-12-01T12:00:00.000Z'),
      stepped('a', 'again', '2026-12-04T17:00:00.000Z'),
      stepped('a', 'hard', '2026-12-04T17:16:00.000Z'),
      stepped('a', 'good', '2026-12-04T17:45:00.000Z'),
    ])
    expect(relearned.get('a')).toMatchObject({
      intervalDays: 3,
      stepMinutes: null,
      ease: 2.3,
      streak: 1,
      dueOn: '2026-12-07',
    })
  })

  it('lê o histórico na ordem do tempo, mesmo fora de ordem', () => {
    const states = buildFlashcardStates([
      review('a', false, '2026-12-03T12:00:00.000Z'),
      review('a', true, '2026-12-01T12:00:00.000Z'),
    ])
    expect(states.get('a')).toMatchObject({ intervalDays: 0, stepMinutes: 15, streak: 0 })
  })

  it('conta o dia em Brasília: 23h de domingo é domingo', () => {
    const states = buildFlashcardStates([review('a', true, '2026-12-14T02:30:00.000Z')])
    expect(states.get('a')?.lastReviewedOn).toBe('2026-12-13')
  })

  it('sem revisão, nenhum estado', () => {
    expect(buildFlashcardStates([]).size).toBe(0)
  })
})

describe('flashcardStatus, isFlashcardDue e isFlashcardReturning (§3.6, §3.7 e §3.10)', () => {
  const base = {
    ease: 2.5,
    streak: 2,
    stepMinutes: null,
    lastReviewedAt: '2026-12-01T12:00:00.000Z',
    lastReviewedOn: '2026-12-01',
  }

  it('novo, aprendendo (abaixo de 14 dias, também o que volta em minutos) e dominado (14 ou mais)', () => {
    expect(flashcardStatus(undefined)).toBe('new')
    expect(flashcardStatus(inDays(13, 2.5, 2))).toBe('learning')
    expect(flashcardStatus(inDays(14, 2.5, 2))).toBe('mastered')
    expect(flashcardStatus({ intervalDays: 0, ease: 2.5, streak: 0, stepMinutes: 15 })).toBe(
      'learning',
    )
  })

  it('o card em dias vence às 0h de Brasília do dia da volta e depois; o novo não vence', () => {
    const state = {
      ...base,
      intervalDays: 1,
      dueAt: '2026-12-02T03:00:00.000Z',
      dueOn: '2026-12-02',
    }
    expect(isFlashcardDue(state, new Date('2026-12-02T02:59:00.000Z'))).toBe(false)
    expect(isFlashcardDue(state, new Date('2026-12-02T03:00:00.000Z'))).toBe(true)
    expect(isFlashcardDue(state, noon('2026-12-20'))).toBe(true)
    expect(isFlashcardDue(undefined, noon('2026-12-20'))).toBe(false)
  })

  it('o card em minutos vence na hora, e até lá está voltando', () => {
    const state = {
      ...base,
      intervalDays: 0,
      streak: 0,
      stepMinutes: 15,
      dueAt: '2026-12-01T12:15:00.000Z',
      dueOn: '2026-12-01',
    }
    expect(isFlashcardDue(state, new Date('2026-12-01T12:14:59.000Z'))).toBe(false)
    expect(isFlashcardReturning(state, new Date('2026-12-01T12:14:59.000Z'))).toBe(true)
    expect(isFlashcardDue(state, new Date('2026-12-01T12:15:00.000Z'))).toBe(true)
    expect(isFlashcardReturning(state, new Date('2026-12-01T12:15:00.000Z'))).toBe(false)
    expect(isFlashcardReturning(undefined, noon('2026-12-01'))).toBe(false)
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
    const batch = buildDailyBatch({ deck, reviews, now: noon('2026-12-14'), perDay: 2 })
    expect(batch).toEqual({
      cardIds: ['c', 'a', 'd', 'e'],
      dueCount: 2,
      newCount: 2,
      reviewedToday: 0,
      newStartedToday: 0,
      returningCount: 0,
      nextReturnAt: null,
    })
  })

  it('os vencidos não têm teto: o limite é só dos novos', () => {
    const reviews = ['a', 'b', 'c', 'd'].map((id, index) =>
      review(id, true, `2026-12-1${index}T12:00:00.000Z`),
    )
    const batch = buildDailyBatch({ deck, reviews, now: noon('2026-12-20'), perDay: 1 })
    expect(batch.cardIds).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(batch).toMatchObject({ dueCount: 4, newCount: 1 })
    expect(buildDailyBatch({ deck, reviews, now: noon('2026-12-20'), perDay: 0 }).cardIds).toEqual([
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
    const batch = buildDailyBatch({ deck, reviews, now: noon('2026-12-14'), perDay: 0 })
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
    const batch = buildDailyBatch({ deck, reviews, now: noon('2026-12-14'), perDay: 3 })
    // b, errado às 9h10 de Brasília, venceu às 9h25 (§3.12) e volta como revisão.
    expect(batch).toEqual({
      cardIds: ['b', 'd'],
      dueCount: 1,
      newCount: 1,
      reviewedToday: 3,
      newStartedToday: 2,
      returningCount: 0,
      nextReturnAt: null,
    })
  })

  it('lote concluído quando não há vencido e o limite de novos foi alcançado', () => {
    const reviews = deck.map((id, index) => graded(id, 'good', `2026-12-14T1${index}:00:00.000Z`))
    const batch = buildDailyBatch({ deck, reviews, now: noon('2026-12-14'), perDay: 5 })
    expect(batch).toMatchObject({ cardIds: [], reviewedToday: 6, newStartedToday: 6 })
  })

  it('o card errado antes da D43 pode estar vencido já hoje (§3.12)', () => {
    // Errei às 9h de Brasília, sem learningSteps: antes voltaria amanhã; agora, às 9h15.
    const reviews = [graded('a', 'again', '2026-12-14T12:00:00.000Z')]
    expect(buildDailyBatch({ deck, reviews, now: noon('2026-12-14'), perDay: 1 })).toMatchObject({
      cardIds: ['a'],
      dueCount: 1,
      newCount: 0,
    })
  })

  it('baralho vazio, ou limite zero sem vencido, dá lote vazio', () => {
    expect(buildDailyBatch({ deck: [], reviews: [], now: noon('2026-12-14'), perDay: 20 })).toEqual(
      {
        cardIds: [],
        dueCount: 0,
        newCount: 0,
        reviewedToday: 0,
        newStartedToday: 0,
        returningCount: 0,
        nextReturnAt: null,
      },
    )
    expect(
      buildDailyBatch({ deck, reviews: [], now: noon('2026-12-14'), perDay: 0 }).cardIds,
    ).toEqual([])
  })

  it('sem revisão, o lote é o começo do baralho', () => {
    expect(
      buildDailyBatch({ deck, reviews: [], now: noon('2026-12-14'), perDay: 20 }).cardIds,
    ).toEqual(deck)
  })

  it('o card errado volta ao lote em 15 minutos, como revisão, e não conta de novo como novo (§4.7)', () => {
    // Meio-dia de Brasília é 15h UTC.
    const reviews = [
      stepped('a', 'again', '2026-12-14T15:00:00.000Z'),
      stepped('b', 'hard', '2026-12-14T15:05:00.000Z'),
    ]
    const before = buildDailyBatch({
      deck,
      reviews,
      now: new Date('2026-12-14T15:10:00.000Z'),
      perDay: 3,
    })
    expect(before).toMatchObject({
      cardIds: ['c'],
      dueCount: 0,
      newCount: 1,
      newStartedToday: 2,
      returningCount: 2,
      nextReturnAt: '2026-12-14T15:15:00.000Z',
    })
    const after = buildDailyBatch({
      deck,
      reviews,
      now: new Date('2026-12-14T15:20:00.000Z'),
      perDay: 3,
    })
    expect(after).toMatchObject({
      cardIds: ['a', 'c'],
      dueCount: 1,
      newCount: 1,
      returningCount: 1,
      nextReturnAt: '2026-12-14T15:30:00.000Z',
    })
    const later = buildDailyBatch({
      deck,
      reviews,
      now: new Date('2026-12-14T15:40:00.000Z'),
      perDay: 3,
    })
    expect(later).toMatchObject({ cardIds: ['a', 'b', 'c'], returningCount: 0, nextReturnAt: null })
  })
})
