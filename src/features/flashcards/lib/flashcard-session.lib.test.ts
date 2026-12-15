import { describe, expect, it } from 'vitest'

import {
  SESSION_START,
  answerCard,
  flipCard,
  isSessionFinished,
  summarizeSession,
} from './flashcard-session.lib'

describe('sessão de flashcards (regras de Flashcards, §5)', () => {
  it('vira o card e, com a resposta, passa ao próximo com a frente à vista', () => {
    const flipped = flipCard(SESSION_START)
    expect(flipped).toEqual({ index: 0, flipped: true, answers: [] })
    expect(flipCard(flipped)).toBe(flipped)
    expect(answerCard(flipped, { cardId: 'a', grade: 'good' })).toEqual({
      index: 1,
      flipped: false,
      answers: [{ cardId: 'a', grade: 'good' }],
    })
  })

  it('acaba depois do último card; fila vazia já começa acabada', () => {
    const one = answerCard(SESSION_START, { cardId: 'a', grade: 'again' })
    expect(isSessionFinished(SESSION_START, 1)).toBe(false)
    expect(isSessionFinished(one, 1)).toBe(true)
    expect(isSessionFinished(SESSION_START, 0)).toBe(true)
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
