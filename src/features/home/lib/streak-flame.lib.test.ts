import { describe, expect, it } from 'vitest'

import { flameLevel, streakDays } from './streak-flame.lib'

describe('flameLevel (regras do Início, §3.3)', () => {
  it.each([
    [0, 0],
    [1, 1],
    [4, 4],
    [7, 7],
    [8, 7],
    [40, 7],
  ])('%i dias seguidos dão o fogo %i', (days, level) => {
    expect(flameLevel(days)).toBe(level)
  })
})

describe('streakDays', () => {
  const TODAY = '2026-12-17'

  it('fogo nos dias com resposta, sem fogo nos outros, e hoje em aberto', () => {
    const view = streakDays(
      [
        { date: '2026-12-15', days: 0 },
        { date: '2026-12-16', days: 9 },
        { date: TODAY, days: 0 },
      ],
      TODAY,
    )

    expect(view).toEqual([
      { date: '2026-12-15', state: 'missed' },
      { date: '2026-12-16', state: 'flame', level: 7, days: 9 },
      { date: TODAY, state: 'open' },
    ])
  })

  it('hoje com resposta tem fogo', () => {
    expect(streakDays([{ date: TODAY, days: 2 }], TODAY)).toEqual([
      { date: TODAY, state: 'flame', level: 2, days: 2 },
    ])
  })
})
