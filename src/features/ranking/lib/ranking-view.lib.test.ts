import { describe, expect, it } from 'vitest'

import { podiumOf, rankingPercent, weekForSearch } from './ranking-view.lib'

const week = (start: string) => ({
  start,
  end: start,
  status: 'closed' as const,
  closesAt: '2026-12-14T03:00:00.000Z',
})

describe('ranking-view.lib (regras de Ranking, §5)', () => {
  it('dá o pódio só às três primeiras posições', () => {
    expect([1, 2, 3, 4, 0].map(podiumOf)).toEqual([1, 2, 3, null, null])
  })

  it('arredonda a taxa e dá nulo sem resposta', () => {
    expect(rankingPercent({ correct: 2, answered: 3 })).toBe(67)
    expect(rankingPercent({ correct: 0, answered: 0 })).toBeNull()
  })

  it('tira a semana em andamento do endereço', () => {
    const weeks = [week('2026-12-14'), week('2026-12-07')]
    expect(weekForSearch(weeks, '2026-12-14')).toBeUndefined()
    expect(weekForSearch(weeks, '2026-12-07')).toBe('2026-12-07')
  })
})
