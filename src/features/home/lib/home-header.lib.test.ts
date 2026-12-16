import { describe, expect, it } from 'vitest'

import { firstName, goalProgress, greetingPeriod } from './home-header.lib'

describe('greetingPeriod', () => {
  it('segue as faixas da regra (regras do Início, §2.1)', () => {
    expect(greetingPeriod(4)).toBe('evening')
    expect(greetingPeriod(5)).toBe('morning')
    expect(greetingPeriod(11)).toBe('morning')
    expect(greetingPeriod(12)).toBe('afternoon')
    expect(greetingPeriod(17)).toBe('afternoon')
    expect(greetingPeriod(18)).toBe('evening')
  })
})

describe('firstName', () => {
  it('pega a primeira palavra', () => {
    expect(firstName(' Ana Paula Souza ')).toBe('Ana')
  })
})

describe('goalProgress', () => {
  it('vai de 0 a 100, sem passar (§3.1)', () => {
    expect(goalProgress(0, 20)).toBe(0)
    expect(goalProgress(5, 20)).toBe(25)
    expect(goalProgress(30, 20)).toBe(100)
  })
})
