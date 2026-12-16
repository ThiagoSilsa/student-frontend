import { describe, expect, it } from 'vitest'

import { disciplineTotals } from './learn-nav.lib'

// Types
import type { LearnDiscipline } from '../types/learn.types'

const topic = (id: string, summaryCount: number, reviewedCount: number) => ({
  id,
  name: `Assunto ${id}`,
  summaryCount,
  reviewedCount,
  hasMindMap: false,
})

const DISCIPLINES: LearnDiscipline[] = [
  { id: 'd1', name: 'Português', topics: [topic('t1', 3, 1), topic('t2', 2, 2)] },
  { id: 'd2', name: 'Informática', topics: [topic('t3', 0, 0)] },
  { id: 'd3', name: 'Constitucional', topics: [topic('t4', 4, 0)] },
]

describe('disciplineTotals (§2.5)', () => {
  it('soma os assuntos, os resumos e os revisados', () => {
    expect(disciplineTotals(DISCIPLINES[0])).toEqual({ topics: 2, summaries: 5, reviewed: 3 })
    expect(disciplineTotals(DISCIPLINES[1])).toEqual({ topics: 1, summaries: 0, reviewed: 0 })
  })

  it('disciplina sem assunto dá zero', () => {
    expect(disciplineTotals({ id: 'd9', name: 'Vazia', topics: [] })).toEqual({
      topics: 0,
      summaries: 0,
      reviewed: 0,
    })
  })
})
