import { describe, expect, it } from 'vitest'

import { performanceSearchSchema } from './performance-search.schema'

const D1 = '11111111-1111-4111-8111-111111111111'

describe('performanceSearchSchema (regras de Desempenho, §9)', () => {
  it('aceita a aba, o período, os dias, as disciplinas abertas e o agrupamento', () => {
    expect(
      performanceSearchSchema.parse({
        tab: 'evolution',
        period: 'custom',
        from: '2026-12-01',
        to: '2026-12-10',
        open: [D1],
        groupBy: 'week',
        sort: 'class',
        dir: 'asc',
      }),
    ).toEqual({
      tab: 'evolution',
      sort: 'class',
      dir: 'asc',
      period: 'custom',
      from: '2026-12-01',
      to: '2026-12-10',
      open: [D1],
      disciplineId: undefined,
      groupBy: 'week',
    })
  })

  it('ignora cada valor desconhecido sem derrubar os outros', () => {
    expect(
      performanceSearchSchema.parse({
        tab: 'x',
        period: 'week',
        from: '2026-02-30',
        to: 20261201,
        open: ['x', D1],
        disciplineId: 12,
        groupBy: 'week',
        sort: 'rank',
        dir: 'up',
      }),
    ).toEqual({
      sort: undefined,
      dir: undefined,
      tab: undefined,
      period: undefined,
      from: undefined,
      to: undefined,
      open: [D1],
      disciplineId: undefined,
      groupBy: 'week',
    })
  })

  it('leva o agrupamento do link antigo da evolução para o groupBy (§9)', () => {
    expect(performanceSearchSchema.parse({ tab: 'evolution', period: 'week' })).toMatchObject({
      tab: 'evolution',
      period: undefined,
      groupBy: 'week',
    })
    expect(performanceSearchSchema.parse({ period: 'day', groupBy: 'week' })).toMatchObject({
      period: undefined,
      groupBy: 'week',
    })
    expect(performanceSearchSchema.parse({ period: '7d' })).toMatchObject({
      period: '7d',
      groupBy: undefined,
    })
  })

  it('guarda a disciplina do link antigo (§9)', () => {
    expect(performanceSearchSchema.parse({ disciplineId: D1 }).disciplineId).toBe(D1)
  })
})
