import { describe, expect, it } from 'vitest'

import { alignPageOffset, lastPageOffset } from './page-offset.lib'

describe('lastPageOffset', () => {
  it('aponta a última página que existe', () => {
    expect(lastPageOffset(25, 12)).toBe(24)
    expect(lastPageOffset(24, 12)).toBe(12)
    expect(lastPageOffset(1, 12)).toBe(0)
  })

  it('devolve 0 para a lista vazia', () => {
    expect(lastPageOffset(0, 12)).toBe(0)
  })

  it('devolve 0 para tamanho de página inválido', () => {
    expect(lastPageOffset(25, 0)).toBe(0)
  })
})

describe('alignPageOffset', () => {
  it('mantém o começo de uma página', () => {
    expect(alignPageOffset(0, 10)).toBe(0)
    expect(alignPageOffset(20, 10)).toBe(20)
    expect(alignPageOffset(96, 48)).toBe(96)
  })

  it('fora do passo, volta ao começo da página que contém o offset', () => {
    expect(alignPageOffset(15, 10)).toBe(10)
    expect(alignPageOffset(9, 10)).toBe(0)
    expect(alignPageOffset(59, 20)).toBe(40)
  })

  it('negativo, sem valor ou com um que não é número, volta à primeira página', () => {
    expect(alignPageOffset(-10, 10)).toBe(0)
    expect(alignPageOffset(undefined, 10)).toBe(0)
    expect(alignPageOffset(Number.NaN, 10)).toBe(0)
    expect(alignPageOffset(Number.POSITIVE_INFINITY, 10)).toBe(0)
  })

  it('devolve 0 para tamanho de página inválido', () => {
    expect(alignPageOffset(30, 0)).toBe(0)
  })
})
