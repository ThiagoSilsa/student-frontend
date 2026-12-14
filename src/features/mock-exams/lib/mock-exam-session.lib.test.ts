import { describe, expect, it } from 'vitest'

import {
  countMarked,
  examAppearance,
  formatCountdown,
  isRunningOut,
  remainingMs,
  toggleChoice,
  toggleCut,
} from './mock-exam-session.lib'

describe('marcar e cortar (regras de Simulados, §4.2)', () => {
  it('clicar marca, clicar de novo desmarca e outra troca', () => {
    expect(toggleChoice(null, 2)).toBe(2)
    expect(toggleChoice(2, 2)).toBeNull()
    expect(toggleChoice(2, 0)).toBe(0)
  })

  it('liga e desliga o corte, em ordem', () => {
    expect(toggleCut([3], 1)).toEqual([1, 3])
    expect(toggleCut([1, 3], 3)).toEqual([1])
  })

  it('mostra marcada, cortada ou livre, sem certo nem errado', () => {
    expect(examAppearance(1, 1, [1])).toBe('selected')
    expect(examAppearance(2, 1, [2])).toBe('cut')
    expect(examAppearance(3, 1, [2])).toBe('idle')
  })

  it('conta as marcadas, com ausente como em branco', () => {
    expect(countMarked(['a', 'b', 'c'], { a: 0, b: null })).toBe(1)
  })
})

describe('cronômetro (§4.5)', () => {
  it('diz o que falta, nunca negativo', () => {
    const now = Date.parse('2026-12-14T13:00:00.000Z')
    expect(remainingMs('2026-12-14T13:00:30.000Z', now)).toBe(30_000)
    expect(remainingMs('2026-12-14T12:59:00.000Z', now)).toBe(0)
  })

  it('mostra H:MM:SS com hora e MM:SS sem', () => {
    expect(formatCountdown(5 * 3600_000)).toBe('5:00:00')
    expect(formatCountdown(3600_000 + 61_000)).toBe('1:01:01')
    expect(formatCountdown(9 * 60_000 + 5_000)).toBe('09:05')
    expect(formatCountdown(400)).toBe('00:01')
    expect(formatCountdown(0)).toBe('00:00')
  })

  it('fica em destaque nos últimos 10 minutos', () => {
    expect(isRunningOut(10 * 60_000)).toBe(true)
    expect(isRunningOut(10 * 60_000 + 1)).toBe(false)
  })
})
