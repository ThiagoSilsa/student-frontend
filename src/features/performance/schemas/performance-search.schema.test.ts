import { describe, expect, it } from 'vitest'

import { performanceSearchSchema } from './performance-search.schema'

describe('performanceSearchSchema (regras de Desempenho, §9)', () => {
  it('aceita a aba, a disciplina e o período', () => {
    expect(
      performanceSearchSchema.parse({ tab: 'evolution', disciplineId: 'abc', period: 'week' }),
    ).toEqual({ tab: 'evolution', disciplineId: 'abc', period: 'week' })
  })

  it('ignora cada valor desconhecido sem derrubar os outros', () => {
    expect(performanceSearchSchema.parse({ tab: 'x', disciplineId: 12, period: 'week' })).toEqual({
      tab: undefined,
      disciplineId: undefined,
      period: 'week',
    })
  })
})
