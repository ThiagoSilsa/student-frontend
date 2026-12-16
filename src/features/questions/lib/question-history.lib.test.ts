import { describe, expect, it } from 'vitest'

import { summarizeHistory } from './question-history.lib'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'

/** Uma resposta, certa ou errada. */
function answer(correct: boolean): QuestionAnswer {
  return {
    id: '0b6f6c1e-8d2a-4f3b-9c1d-2e3f4a5b6c7d',
    questionId: 'dc8acdc4-29d1-5afb-8806-8b0cb6fc07f8',
    choiceIndex: 0,
    correct,
    answeredAt: '2026-12-10T10:00:00.000Z',
    origin: 'questions',
    notebookId: null,
  }
}

describe('summarizeHistory', () => {
  it('conta as respostas e as certas (regras de Questões, §8)', () => {
    expect(summarizeHistory([answer(true), answer(false), answer(true)])).toEqual({
      total: 3,
      correct: 2,
    })
  })

  it('sem resposta, zero', () => {
    expect(summarizeHistory([])).toEqual({ total: 0, correct: 0 })
  })
})
