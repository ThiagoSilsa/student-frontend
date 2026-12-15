import { describe, expect, it } from 'vitest'

import { intervalLabel } from './flashcard-interval.lib'

describe('intervalLabel (regras de Flashcards, §5.6)', () => {
  it('até 29 dias, em dias', () => {
    expect(intervalLabel(1)).toEqual({ unit: 'day', count: 1 })
    expect(intervalLabel(29)).toEqual({ unit: 'day', count: 29 })
  })

  it('de 30 a 364, em meses arredondados', () => {
    expect(intervalLabel(30)).toEqual({ unit: 'month', count: 1 })
    expect(intervalLabel(44)).toEqual({ unit: 'month', count: 1 })
    expect(intervalLabel(46)).toEqual({ unit: 'month', count: 2 })
    expect(intervalLabel(364)).toEqual({ unit: 'month', count: 12 })
  })

  it('com 365, 1 ano', () => {
    expect(intervalLabel(365)).toEqual({ unit: 'year', count: 1 })
  })

  it('nunca menos de 1 dia', () => {
    expect(intervalLabel(0)).toEqual({ unit: 'day', count: 1 })
    expect(intervalLabel(-3)).toEqual({ unit: 'day', count: 1 })
  })
})
