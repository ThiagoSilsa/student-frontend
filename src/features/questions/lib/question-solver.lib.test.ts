import { describe, expect, it } from 'vitest'

import {
  INITIAL_SOLVE_STATE,
  alternativeAppearance,
  canAnswer,
  cutAlternative,
  markAnswered,
  selectAlternative,
} from './question-solver.lib'
import type { SolvedAnswer } from './question-solver.lib'

const ANSWER: SolvedAnswer = {
  choiceIndex: 1,
  correct: false,
  correction: {
    correctIndex: 2,
    comment: 'Porque sim.',
    article: 'Art. 1º',
    excerpts: [],
    summaries: [],
  },
}

describe('selectAlternative', () => {
  it('marca e desmarca (regras de Questões, §4.3)', () => {
    const selected = selectAlternative(INITIAL_SOLVE_STATE, 2, 5)

    expect(selected.selected).toBe(2)
    expect(selectAlternative(selected, 2, 5).selected).toBeNull()
    expect(selectAlternative(selected, 3, 5).selected).toBe(3)
  })

  it('ignora alternativa cortada, inexistente ou depois de responder', () => {
    const cut = cutAlternative(INITIAL_SOLVE_STATE, 1, 4)

    expect(selectAlternative(cut, 1, 4)).toBe(cut)
    expect(selectAlternative(INITIAL_SOLVE_STATE, 4, 4)).toBe(INITIAL_SOLVE_STATE)
    expect(selectAlternative(INITIAL_SOLVE_STATE, -1, 4)).toBe(INITIAL_SOLVE_STATE)
    const answered = markAnswered(INITIAL_SOLVE_STATE, ANSWER)
    expect(selectAlternative(answered, 0, 4)).toBe(answered)
  })
})

describe('cutAlternative', () => {
  it('corta, desfaz e desmarca a cortada (§4.4)', () => {
    const selected = selectAlternative(INITIAL_SOLVE_STATE, 2, 5)

    const cut = cutAlternative(cutAlternative(selected, 3, 5), 2, 5)

    expect(cut.cut).toEqual([2, 3])
    expect(cut.selected).toBeNull()
    expect(cutAlternative(cut, 3, 5).cut).toEqual([2])
  })

  it('não corta a outra alternativa marcada nem depois de responder', () => {
    const selected = selectAlternative(INITIAL_SOLVE_STATE, 0, 4)

    expect(cutAlternative(selected, 1, 4).selected).toBe(0)
    const answered = markAnswered(selected, ANSWER)
    expect(cutAlternative(answered, 1, 4)).toBe(answered)
    expect(cutAlternative(INITIAL_SOLVE_STATE, 9, 4)).toBe(INITIAL_SOLVE_STATE)
  })
})

describe('canAnswer / markAnswered', () => {
  it('responde só com uma marcada e uma vez por visita (§4.5)', () => {
    const selected = selectAlternative(INITIAL_SOLVE_STATE, 1, 4)

    expect(canAnswer(INITIAL_SOLVE_STATE)).toBe(false)
    expect(canAnswer(selected)).toBe(true)
    const answered = markAnswered(selected, ANSWER)
    expect(answered).toMatchObject({ selected: null, answered: ANSWER })
    expect(canAnswer(answered)).toBe(false)
  })
})

describe('alternativeAppearance', () => {
  it('antes de responder: marcada, cortada ou em repouso', () => {
    const state = cutAlternative(selectAlternative(INITIAL_SOLVE_STATE, 0, 4), 3, 4)

    expect([0, 1, 3].map((index) => alternativeAppearance(state, index))).toEqual([
      'selected',
      'idle',
      'cut',
    ])
  })

  it('depois de responder: a certa verde, a escolhida errada vermelha, o corte fica', () => {
    const state = markAnswered(cutAlternative(INITIAL_SOLVE_STATE, 3, 4), ANSWER)

    expect([0, 1, 2, 3].map((index) => alternativeAppearance(state, index))).toEqual([
      'idle',
      'wrong',
      'correct',
      'cut',
    ])
  })
})
