import { describe, expect, it } from 'vitest'

import { mockExamAttemptSearchSchema } from './mock-exam-attempt-search.schema'

describe('mockExamAttemptSearchSchema', () => {
  it('lê a posição da revisão, em número ou texto', () => {
    expect(mockExamAttemptSearchSchema.parse({ review: 3 })).toEqual({ review: 3 })
    expect(mockExamAttemptSearchSchema.parse({ review: '7' })).toEqual({ review: 7 })
  })

  it('descarta valor ruim', () => {
    expect(mockExamAttemptSearchSchema.parse({ review: 'x' })).toEqual({ review: undefined })
    expect(mockExamAttemptSearchSchema.parse({ review: 0 })).toEqual({ review: undefined })
    expect(mockExamAttemptSearchSchema.parse({})).toEqual({})
  })
})
