import { describe, expect, it } from 'vitest'

import { rankingSearchSchema } from './ranking-search.schema'

describe('rankingSearchSchema (regras de Ranking, §6)', () => {
  it('aceita uma data e descarta o resto', () => {
    expect(rankingSearchSchema.parse({ week: '2026-12-07' })).toEqual({ week: '2026-12-07' })
    expect(rankingSearchSchema.parse({ week: 'ontem' })).toEqual({ week: undefined })
    expect(rankingSearchSchema.parse({ week: 20261207 })).toEqual({ week: undefined })
    expect(rankingSearchSchema.parse({})).toEqual({})
  })
})
