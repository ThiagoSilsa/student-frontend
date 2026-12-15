import { describe, expect, it } from 'vitest'

import { DAY_ROLLOVER_SLACK_MS } from '../constants/home.constants'
import { delayUntilNextBrasiliaDay, homeRefetchDelay } from './home-refresh.lib'

const MINUTE = 60_000

describe('delayUntilNextBrasiliaDay', () => {
  it('conta até a meia-noite de Brasília, e não a do UTC (regras do Início, §9.3)', () => {
    // 23h50 de Brasília (02h50 UTC): faltam 10 minutos.
    const now = Date.parse('2026-12-18T02:50:00Z')
    expect(delayUntilNextBrasiliaDay(now)).toBe(10 * MINUTE + DAY_ROLLOVER_SLACK_MS)
  })

  it('logo depois da meia-noite, espera o dia inteiro', () => {
    const now = Date.parse('2026-12-21T03:00:00Z')
    expect(delayUntilNextBrasiliaDay(now)).toBe(24 * 60 * MINUTE + DAY_ROLLOVER_SLACK_MS)
  })
})

describe('homeRefetchDelay', () => {
  const now = Date.parse('2026-12-17T15:00:00Z')

  it('sem card voltando, pede de novo na virada do dia', () => {
    expect(homeRefetchDelay(null, now)).toBe(delayUntilNextBrasiliaDay(now))
  })

  it('com card voltando antes da meia-noite, pede quando ele volta (§5.3)', () => {
    const delay = homeRefetchDelay('2026-12-17T15:15:00Z', now)
    expect(delay).toBeGreaterThanOrEqual(15 * MINUTE)
    expect(delay).toBeLessThan(delayUntilNextBrasiliaDay(now))
  })

  it('com o card voltando depois da meia-noite, a virada vem primeiro', () => {
    expect(homeRefetchDelay('2026-12-18T12:00:00Z', now)).toBe(delayUntilNextBrasiliaDay(now))
  })
})
