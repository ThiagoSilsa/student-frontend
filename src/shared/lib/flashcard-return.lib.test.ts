import { describe, expect, it } from 'vitest'

import { formatReturnTime, refetchDelayUntilReturn } from './flashcard-return.lib'

describe('formatReturnTime (regras de Flashcards, §4.7)', () => {
  it('mostra a hora e os minutos no fuso de quem lê', () => {
    const local = new Date(2026, 11, 14, 14, 5)
    expect(formatReturnTime(local.toISOString(), 'pt-BR')).toBe('14:05')
  })
})

describe('refetchDelayUntilReturn (§4.7)', () => {
  const now = Date.parse('2026-12-14T15:00:00.000Z')

  it('espera até a volta, com a folga de um segundo', () => {
    expect(refetchDelayUntilReturn('2026-12-14T15:15:00.000Z', now)).toBe(15 * 60_000 + 1_000)
  })

  it('a volta já passada pede logo, só com a folga', () => {
    expect(refetchDelayUntilReturn('2026-12-14T14:00:00.000Z', now)).toBe(1_000)
  })

  it('sem card voltando, ou com instante inválido, não pede', () => {
    expect(refetchDelayUntilReturn(null, now)).toBe(false)
    expect(refetchDelayUntilReturn('x', now)).toBe(false)
  })
})
