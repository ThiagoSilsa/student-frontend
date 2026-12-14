import { describe, expect, it } from 'vitest'

import { examCountdown, firstName, goalProgress, greetingPeriod } from './home-header.lib'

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

describe('examCountdown', () => {
  it('conta os dias até a prova, e diz quando é hoje (§2.2)', () => {
    expect(examCountdown('2027-01-24', '2026-12-14')).toEqual({ kind: 'days', days: 41 })
    expect(examCountdown('2026-12-14', '2026-12-14')).toEqual({ kind: 'today' })
  })

  it('não mostra nada sem data ou depois da prova', () => {
    expect(examCountdown(null, '2026-12-14')).toBeNull()
    expect(examCountdown('2026-12-13', '2026-12-14')).toBeNull()
  })
})

describe('goalProgress', () => {
  it('vai de 0 a 100, sem passar (§3.1)', () => {
    expect(goalProgress(0, 20)).toBe(0)
    expect(goalProgress(5, 20)).toBe(25)
    expect(goalProgress(30, 20)).toBe(100)
  })
})
