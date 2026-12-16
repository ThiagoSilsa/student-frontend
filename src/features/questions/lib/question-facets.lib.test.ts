import { describe, expect, it } from 'vitest'

import { countFacets } from './question-facets.lib'

import type { FacetReader } from './question-facets.lib'

type Item = { id: string; topics: string[]; year: string; level: string }

const ITEMS: Item[] = [
  { id: 'q1', topics: ['crase'], year: '2025', level: 'hard' },
  { id: 'q2', topics: ['crase', 'texto'], year: '2025', level: 'easy' },
  { id: 'q3', topics: ['texto'], year: '2024', level: 'hard' },
  { id: 'q4', topics: ['atos'], year: '2024', level: 'easy' },
]

/** Uma faceta: sem escolha, passa tudo; com escolha, basta um dos valores (§3.9). */
function reader(chosen: string[], valuesOf: (item: Item) => string[]): FacetReader<Item> {
  return {
    matches: (item) => chosen.length === 0 || valuesOf(item).some((v) => chosen.includes(v)),
    valuesOf,
  }
}

function readers(chosen: { topics?: string[]; years?: string[]; levels?: string[] }) {
  return {
    topics: reader(chosen.topics ?? [], (item) => item.topics),
    years: reader(chosen.years ?? [], (item) => [item.year]),
    levels: reader(chosen.levels ?? [], (item) => [item.level]),
  }
}

const asObject = (map: Map<string, number>) => Object.fromEntries(map)

describe('countFacets (regras de Questões, §3.14)', () => {
  it('sem filtro, conta tudo, e o item em dois valores conta em cada um', () => {
    const counts = countFacets(ITEMS, readers({}))

    expect(asObject(counts.topics)).toEqual({ crase: 2, texto: 2, atos: 1 })
    expect(asObject(counts.years)).toEqual({ '2025': 2, '2024': 2 })
    expect(asObject(counts.levels)).toEqual({ hard: 2, easy: 2 })
  })

  it('cada faceta ignora o próprio filtro e aplica os outros', () => {
    const counts = countFacets(ITEMS, readers({ levels: ['hard'] }))

    // Os outros filtros contam só as difíceis.
    expect(asObject(counts.topics)).toEqual({ crase: 1, texto: 1 })
    expect(asObject(counts.years)).toEqual({ '2025': 1, '2024': 1 })
    // A dificuldade ignora a dificuldade escolhida: "fácil" acrescentaria 2.
    expect(asObject(counts.levels)).toEqual({ hard: 2, easy: 2 })
  })

  it('com dois filtros, o item que falha num só conta só na faceta dele', () => {
    const counts = countFacets(ITEMS, readers({ levels: ['hard'], years: ['2025'] }))

    // q1 passa em tudo; q2 falha só na dificuldade; q3 falha só no ano; q4 falha nos dois.
    expect(asObject(counts.topics)).toEqual({ crase: 1 })
    expect(asObject(counts.levels)).toEqual({ hard: 1, easy: 1 })
    expect(asObject(counts.years)).toEqual({ '2025': 1, '2024': 1 })
  })

  it('o item que falha em dois filtros não conta em nenhum', () => {
    const counts = countFacets(ITEMS, readers({ topics: ['atos'], years: ['2025'] }))

    // q4 (atos, 2024) falha só no ano; q1 e q2 falham só no assunto.
    expect(asObject(counts.topics)).toEqual({ crase: 2, texto: 1 })
    expect(asObject(counts.years)).toEqual({ '2024': 1 })
    expect(asObject(counts.levels)).toEqual({})
  })

  it('o valor repetido no item conta uma vez', () => {
    const counts = countFacets([{ ...ITEMS[0], topics: ['crase', 'crase'] }], readers({}))

    expect(asObject(counts.topics)).toEqual({ crase: 1 })
  })

  it('sem itens, todas as facetas vêm vazias', () => {
    const counts = countFacets([], readers({ topics: ['crase'] }))

    expect(counts.topics.size).toBe(0)
    expect(counts.years.size).toBe(0)
  })
})
