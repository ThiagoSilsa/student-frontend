import { describe, expect, it } from 'vitest'

import { learnSearchSchema } from './learn-search.schema'

const TOPIC = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'

describe('learnSearchSchema (regras de Aprendizado, §2.3, §6.1 e §7.3)', () => {
  it('lê o assunto, o mapa, o resumo e a busca', () => {
    expect(
      learnSearchSchema.parse({ topicId: TOPIC, view: 'map', summaryId: TOPIC, q: 'licença' }),
    ).toEqual({ topicId: TOPIC, view: 'map', summaryId: TOPIC, q: 'licença' })
  })

  it('a busca numérica vira texto', () => {
    expect(learnSearchSchema.parse({ q: 30 })).toEqual({ q: '30' })
  })

  it('lê as disciplinas abertas, sem os ids errados nem os repetidos (§2.5)', () => {
    expect(learnSearchSchema.parse({ open: [TOPIC, 'x', 3, TOPIC] })).toEqual({ open: [TOPIC] })
    expect(learnSearchSchema.parse({ open: [] })).toEqual({ open: [] })
    expect(learnSearchSchema.parse({ open: 'd1' })).toEqual({ open: undefined })
  })

  it('valores errados só somem', () => {
    expect(learnSearchSchema.parse({ topicId: 'x', view: 'grid', summaryId: 1 })).toEqual({
      topicId: undefined,
      view: undefined,
      summaryId: undefined,
    })
    expect(learnSearchSchema.parse({})).toEqual({})
  })
})
