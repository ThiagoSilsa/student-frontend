import { describe, expect, it } from 'vitest'

import { normalizeGenericTableLimit } from './generic-table-limit.lib'

describe('normalizeGenericTableLimit', () => {
  it('mantém um tamanho que o seletor oferece', () => {
    expect(normalizeGenericTableLimit(10, 20)).toBe(10)
    expect(normalizeGenericTableLimit(30, 10)).toBe(30)
    expect(normalizeGenericTableLimit(50, 10)).toBe(50)
  })

  it('acima do teto da API, volta ao padrão da tela', () => {
    expect(normalizeGenericTableLimit(60, 10)).toBe(10)
    expect(normalizeGenericTableLimit(100, 20)).toBe(20)
  })

  it('sem valor, ou com um que o seletor não tem, volta ao padrão', () => {
    expect(normalizeGenericTableLimit(undefined, 10)).toBe(10)
    expect(normalizeGenericTableLimit(0, 10)).toBe(10)
    expect(normalizeGenericTableLimit(-10, 10)).toBe(10)
    expect(normalizeGenericTableLimit(15, 20)).toBe(20)
    expect(normalizeGenericTableLimit(12, 10)).toBe(10)
    expect(normalizeGenericTableLimit(Number.NaN, 20)).toBe(20)
  })
})
