import { describe, expect, it } from 'vitest'

import {
  addCivilDays,
  brasiliaCivilDate,
  brasiliaInstant,
  brasiliaWeekKey,
  brasiliaWeekStart,
} from './brasilia-week.lib'

describe('brasiliaCivilDate', () => {
  it('usa o dia de Brasília, não o de UTC', () => {
    // 02h UTC de 15/12 ainda é 14/12, 23h, em Brasília.
    expect(brasiliaCivilDate(new Date('2026-12-15T02:00:00Z'))).toBe('2026-12-14')
    expect(brasiliaCivilDate(new Date('2026-12-15T03:00:00Z'))).toBe('2026-12-15')
  })
})

describe('brasiliaWeekStart / brasiliaWeekKey', () => {
  it('começa a semana na segunda, 0h de Brasília', () => {
    // 14/12/2026 é segunda-feira.
    const start = brasiliaWeekStart(new Date('2026-12-17T15:00:00Z'))

    expect(start.toISOString()).toBe('2026-12-14T03:00:00.000Z')
    expect(brasiliaWeekKey(new Date('2026-12-17T15:00:00Z'))).toBe('2026-12-14')
  })

  it('fecha a semana no domingo, 23h59 de Brasília', () => {
    // Domingo, 20/12, 23h59 em Brasília = segunda, 02h59 UTC: ainda é a semana de 14/12.
    expect(brasiliaWeekKey(new Date('2026-12-21T02:59:00Z'))).toBe('2026-12-14')
    expect(brasiliaWeekKey(new Date('2026-12-21T03:00:00Z'))).toBe('2026-12-21')
  })
})

describe('brasiliaInstant', () => {
  it('converte a hora de Brasília em instante real', () => {
    expect(brasiliaInstant('2026-12-14', 20 * 60).toISOString()).toBe('2026-12-14T23:00:00.000Z')
  })
})

describe('addCivilDays', () => {
  it('soma e subtrai dias atravessando o mês', () => {
    expect(addCivilDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addCivilDays('2026-12-01', -1)).toBe('2026-11-30')
  })
})
