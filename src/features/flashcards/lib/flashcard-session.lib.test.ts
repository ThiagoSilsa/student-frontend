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
    expect(answerCard(flipped, { cardId: 'a', knew: true })).toEqual({
      index: 1,
      flipped: false,
      answers: [{ cardId: 'a', knew: true }],
    })
  })

  it('acaba depois do último card; fila vazia já começa acabada', () => {
    const one = answerCard(SESSION_START, { cardId: 'a', knew: false })
    expect(isSessionFinished(SESSION_START, 1)).toBe(false)
    expect(isSessionFinished(one, 1)).toBe(true)
    expect(isSessionFinished(SESSION_START, 0)).toBe(true)
  })

  it('resume quantos sabia e os que não sabia, sem repetir (§5.5)', () => {
    expect(
      summarizeSession([
        { cardId: 'a', knew: false },
        { cardId: 'b', knew: true },
        { cardId: 'c', knew: false },
        { cardId: 'a', knew: false },
      ]),
    ).toEqual({ knew: 1, missedIds: ['a', 'c'] })
    expect(summarizeSession([])).toEqual({ knew: 0, missedIds: [] })
  })
})
