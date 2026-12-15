import { describe, expect, it } from 'vitest'

import { disciplineTotals, openDisciplineIds, toggleDiscipline } from './learn-nav.lib'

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

describe('openDisciplineIds (regras de Aprendizado, §2.5)', () => {
  it('sem nada no endereço, todas começam fechadas', () => {
    expect(
      openDisciplineIds({ disciplines: DISCIPLINES, open: undefined, topicId: undefined }),
    ).toEqual([])
  })

  it('com um assunto no endereço, abre só a disciplina dele', () => {
    expect(openDisciplineIds({ disciplines: DISCIPLINES, open: undefined, topicId: 't3' })).toEqual(
      ['d2'],
    )
  })

  it('um assunto que não é do curso não abre nada', () => {
    expect(openDisciplineIds({ disciplines: DISCIPLINES, open: undefined, topicId: 'x' })).toEqual(
      [],
    )
  })

  it('as abertas do endereço valem, mesmo com o assunto em outra disciplina', () => {
    expect(
      openDisciplineIds({ disciplines: DISCIPLINES, open: ['d3', 'd1'], topicId: 't3' }),
    ).toEqual(['d1', 'd3'])
  })

  it('a lista vazia do endereço fecha todas, e ids de fora somem', () => {
    expect(openDisciplineIds({ disciplines: DISCIPLINES, open: [], topicId: 't1' })).toEqual([])
    expect(
      openDisciplineIds({ disciplines: DISCIPLINES, open: ['zz', 'd2'], topicId: undefined }),
    ).toEqual(['d2'])
  })
})

describe('toggleDiscipline (§2.5)', () => {
  it('abre a fechada no fim e fecha a aberta, sem mexer nas outras', () => {
    expect(toggleDiscipline(['d1'], 'd3')).toEqual(['d1', 'd3'])
    expect(toggleDiscipline(['d1', 'd3'], 'd1')).toEqual(['d3'])
    expect(toggleDiscipline([], 'd2')).toEqual(['d2'])
  })
})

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
