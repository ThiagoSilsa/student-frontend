import { describe, expect, it } from 'vitest'

import { describeAnsweredAt } from './answered-at.lib'

describe('describeAnsweredAt', () => {
  it('mostra a hora de Brasília para hoje e ontem (regras do Início, §4)', () => {
    expect(describeAnsweredAt('2026-12-17T23:15:00Z', '2026-12-17', 'pt-BR')).toEqual({
      kind: 'today',
      time: '20:15',
    })
    // 01h UTC do dia 17 ainda é 16/12, 22h, em Brasília.
    expect(describeAnsweredAt('2026-12-17T01:00:00Z', '2026-12-17', 'pt-BR')).toEqual({
      kind: 'yesterday',
      time: '22:00',
    })
  })

  it('conta os dias para antes de ontem', () => {
    expect(describeAnsweredAt('2026-12-14T22:00:00Z', '2026-12-17', 'pt-BR')).toEqual({
      kind: 'days-ago',
      days: 3,
    })
  })
})
