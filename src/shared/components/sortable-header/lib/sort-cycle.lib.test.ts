import { describe, expect, it } from 'vitest'

import { resolveAriaSort, resolveNextSortDirection } from './sort-cycle.lib'

describe('resolveNextSortDirection', () => {
  it('começa por decrescente — em número, "maior primeiro" é o que se procura', () => {
    expect(resolveNextSortDirection(null)).toBe('desc')
  })

  it('vai de decrescente para crescente', () => {
    expect(resolveNextSortDirection('desc')).toBe('asc')
  })

  it('fecha o ciclo saindo de crescente para "sem ordenação"', () => {
    expect(resolveNextSortDirection('asc')).toBeNull()
  })

  it('três cliques devolvem a coluna ao estado inicial', () => {
    const afterThreeClicks = resolveNextSortDirection(
      resolveNextSortDirection(resolveNextSortDirection(null)),
    )

    expect(afterThreeClicks).toBeNull()
  })
})

describe('resolveAriaSort', () => {
  it('traduz as direções para o vocabulário do ARIA', () => {
    expect(resolveAriaSort('asc')).toBe('ascending')
    expect(resolveAriaSort('desc')).toBe('descending')
  })

  it('não anuncia ordenação quando não há', () => {
    expect(resolveAriaSort(null)).toBeUndefined()
  })
})
