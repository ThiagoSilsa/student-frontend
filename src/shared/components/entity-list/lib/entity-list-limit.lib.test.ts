import { describe, expect, it } from 'vitest'

import { normalizeEntityListLimit } from './entity-list-limit.lib'

describe('normalizeEntityListLimit', () => {
  it('mantém um tamanho que o seletor oferece', () => {
    expect(normalizeEntityListLimit(12, 48)).toBe(12)
    expect(normalizeEntityListLimit(48, 12)).toBe(48)
  })

  it('o 60 de um endereço antigo volta ao padrão da tela, abaixo do teto da API', () => {
    expect(normalizeEntityListLimit(60, 48)).toBe(48)
    expect(normalizeEntityListLimit(60, 12)).toBe(12)
  })

  it('sem valor, ou com um que o seletor não tem, volta ao padrão', () => {
    expect(normalizeEntityListLimit(undefined, 48)).toBe(48)
    expect(normalizeEntityListLimit(0, 48)).toBe(48)
    expect(normalizeEntityListLimit(50, 12)).toBe(12)
    expect(normalizeEntityListLimit(Number.NaN, 24)).toBe(24)
  })
})
