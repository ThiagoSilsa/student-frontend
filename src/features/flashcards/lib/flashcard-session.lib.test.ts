import { describe, expect, it } from 'vitest'

import {
  answerCard,
  flipCard,
  isSessionFinished,
  isSessionWaiting,
  nextReturnAt,
  releaseDueCards,
  startSession,
  stopWaiting,
  summarizeSession,
  upcomingReturns,
} from './flashcard-session.lib'

const NOW = new Date('2026-12-14T15:00:00.000Z')
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000)

describe('sessão de flashcards (regras de Flashcards, §5)', () => {
  it('vira o card e, com a resposta, passa ao próximo com a frente à vista', () => {
    const flipped = flipCard(startSession(['a', 'b']))
    expect(flipped).toEqual({
      queue: ['a', 'b'],
      index: 0,
      flipped: true,
      answers: [],
      returning: [],
    })
    expect(flipCard(flipped)).toBe(flipped)
    expect(answerCard(flipped, { cardId: 'a', grade: 'good' }, null, NOW)).toEqual({
      queue: ['a', 'b'],
      index: 1,
      flipped: false,
      answers: [{ cardId: 'a', grade: 'good' }],
      returning: [],
    })
  })

  it('acaba depois do último card; fila vazia já começa acabada', () => {
    const one = answerCard(startSession(['a']), { cardId: 'a', grade: 'good' }, null, NOW)
    expect(isSessionFinished(startSession(['a']))).toBe(false)
    expect(isSessionFinished(one)).toBe(true)
    expect(isSessionFinished(startSession([]))).toBe(true)
  })

  it('conta cada botão e lista os errados, sem repetir (§5.8)', () => {
    expect(
      summarizeSession([
        { cardId: 'a', grade: 'again' },
        { cardId: 'b', grade: 'good' },
        { cardId: 'c', grade: 'again' },
        { cardId: 'd', grade: 'hard' },
        { cardId: 'e', grade: 'easy' },
        { cardId: 'a', grade: 'again' },
      ]),
    ).toEqual({ counts: { again: 3, hard: 1, good: 1, easy: 1 }, missedIds: ['a', 'c'] })
    expect(summarizeSession([])).toEqual({
      counts: { again: 0, hard: 0, good: 0, easy: 0 },
      missedIds: [],
    })
  })
})

describe('o card que volta durante a sessão (§5.9)', () => {
  const returnAt = at(15).toISOString()

  it('o card errado espera fora da fila, e a sessão diz quando ele volta', () => {
    const progress = answerCard(
      startSession(['a', 'b']),
      { cardId: 'a', grade: 'again' },
      returnAt,
      NOW,
    )
    expect(progress.queue).toEqual(['a', 'b'])
    expect(progress.index).toBe(1)
    expect(progress.returning).toEqual([{ cardId: 'a', dueAt: returnAt }])
    expect(nextReturnAt(progress)).toBe(returnAt)
  })

  it('o card que venceu entra antes do próximo, ao responder o card da tela', () => {
    let progress = answerCard(
      startSession(['a', 'b', 'c']),
      { cardId: 'a', grade: 'again' },
      returnAt,
      NOW,
    )
    progress = answerCard(progress, { cardId: 'b', grade: 'good' }, null, at(16))
    expect(progress.queue).toEqual(['a', 'b', 'a', 'c'])
    expect(progress.index).toBe(2)
    expect(progress.returning).toEqual([])
  })

  it('no fim da fila, a sessão espera; quando o card vence, ele volta e a sessão segue', () => {
    let progress = answerCard(startSession(['a']), { cardId: 'a', grade: 'hard' }, returnAt, NOW)
    expect(isSessionWaiting(progress)).toBe(true)
    expect(isSessionFinished(progress)).toBe(false)
    expect(releaseDueCards(progress, at(10))).toBe(progress)

    progress = releaseDueCards(progress, at(15))
    expect(progress).toMatchObject({ queue: ['a', 'a'], index: 1, returning: [] })
    expect(isSessionWaiting(progress)).toBe(false)

    progress = answerCard(progress, { cardId: 'a', grade: 'good' }, null, at(16))
    expect(isSessionFinished(progress)).toBe(true)
    expect(summarizeSession(progress.answers).counts).toEqual({
      again: 0,
      hard: 1,
      good: 1,
      easy: 0,
    })
  })

  it('dois cards vencidos entram na ordem em que vencem', () => {
    let progress = startSession(['a', 'b', 'c'])
    progress = answerCard(progress, { cardId: 'a', grade: 'hard' }, at(25).toISOString(), NOW)
    progress = answerCard(progress, { cardId: 'b', grade: 'again' }, at(16).toISOString(), at(1))
    progress = answerCard(progress, { cardId: 'c', grade: 'good' }, null, at(30))
    expect(progress.queue).toEqual(['a', 'b', 'c', 'b', 'a'])
    expect(progress.index).toBe(3)
  })

  it('o aviso conta só os cards que ainda vão voltar', () => {
    let progress = startSession(['a', 'b', 'c'])
    progress = answerCard(progress, { cardId: 'a', grade: 'again' }, at(15).toISOString(), NOW)
    progress = answerCard(progress, { cardId: 'b', grade: 'hard' }, at(26).toISOString(), at(1))
    expect(upcomingReturns(progress, at(2).getTime())).toEqual({
      count: 2,
      nextAt: at(15).toISOString(),
    })
    // O de 15 minutos venceu e entra depois do card da tela: sai do aviso.
    expect(upcomingReturns(progress, at(20).getTime())).toEqual({
      count: 1,
      nextAt: at(26).toISOString(),
    })
    expect(upcomingReturns(progress, at(30).getTime())).toEqual({ count: 0, nextAt: null })
  })

  it('"Encerrar agora" vai ao resultado sem esperar', () => {
    const waiting = answerCard(startSession(['a']), { cardId: 'a', grade: 'again' }, returnAt, NOW)
    const stopped = stopWaiting(waiting)
    expect(isSessionFinished(stopped)).toBe(true)
    expect(nextReturnAt(stopped)).toBeNull()
    expect(stopped.answers).toEqual(waiting.answers)
  })
})
