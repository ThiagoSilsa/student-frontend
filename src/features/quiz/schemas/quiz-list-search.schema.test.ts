import { describe, expect, it } from 'vitest'

import { quizListSearchSchema } from './quiz-list-search.schema'

const DISCIPLINE = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'

describe('quizListSearchSchema (regras de Quiz, §2.4)', () => {
  it('lê a disciplina', () => {
    expect(quizListSearchSchema.parse({ disciplineId: DISCIPLINE })).toEqual({
      disciplineId: DISCIPLINE,
    })
  })

  it('sem disciplina é "Todos", e o valor errado só some', () => {
    expect(quizListSearchSchema.parse({})).toEqual({})
    expect(quizListSearchSchema.parse({ disciplineId: 'portugues' })).toEqual({
      disciplineId: undefined,
    })
  })
})
