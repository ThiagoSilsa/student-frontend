import { describe, expect, it } from 'vitest'

import { intervalLabel } from './flashcard-interval.lib'

const days = (value: number) => ({ unit: 'days' as const, value })

describe('intervalLabel (regras de Flashcards, §5.6 e §5.10)', () => {
  it('em minutos, quando o card volta em minutos', () => {
    expect(intervalLabel({ unit: 'minutes', value: 15 })).toEqual({ unit: 'minute', count: 15 })
    expect(intervalLabel({ unit: 'minutes', value: 25 })).toEqual({ unit: 'minute', count: 25 })
  })

  it('até 29 dias, em dias', () => {
    expect(intervalLabel(days(1))).toEqual({ unit: 'day', count: 1 })
    expect(intervalLabel(days(29))).toEqual({ unit: 'day', count: 29 })
  })

  it('de 30 a 364, em meses arredondados', () => {
    expect(intervalLabel(days(30))).toEqual({ unit: 'month', count: 1 })
    expect(intervalLabel(days(44))).toEqual({ unit: 'month', count: 1 })
    expect(intervalLabel(days(46))).toEqual({ unit: 'month', count: 2 })
    expect(intervalLabel(days(364))).toEqual({ unit: 'month', count: 12 })
  })

  it('com 365, 1 ano', () => {
    expect(intervalLabel(days(365))).toEqual({ unit: 'year', count: 1 })
  })

  it('nunca menos de 1', () => {
    expect(intervalLabel(days(0))).toEqual({ unit: 'day', count: 1 })
    expect(intervalLabel(days(-3))).toEqual({ unit: 'day', count: 1 })
    expect(intervalLabel({ unit: 'minutes', value: 0 })).toEqual({ unit: 'minute', count: 1 })
  })
})
