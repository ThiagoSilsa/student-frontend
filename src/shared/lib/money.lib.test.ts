import { describe, expect, it } from 'vitest'

import { hasAtMostCents, parseMoneyText, roundToCents } from './money.lib'

describe('parseMoneyText', () => {
  it.each([
    ['1500', 1500],
    ['1.500', 1500],
    ['12.345.678', 12345678],
    ['1.500,50', 1500.5],
    ['1.234.567,8', 1234567.8],
    ['1500,5', 1500.5],
    ['1500.5', 1500.5],
    ['1.50', 1.5],
    ['R$ 1.500', 1500],
    ['r$1500,00', 1500],
    ['R$ 1.500,50', 1500.5],
    ['  980 ', 980],
    ['0', 0],
  ])('"%s" vira %s', (text, value) => {
    expect(parseMoneyText(text)).toBe(value)
  })

  it('vazio, ou só "R$", é ausência de valor', () => {
    expect(parseMoneyText('')).toBeNull()
    expect(parseMoneyText('   ')).toBeNull()
    expect(parseMoneyText('R$ ')).toBeNull()
  })

  it.each(['abc', '-10', '1,234', '1,555', '1.5000', '1500.555', '1.500.50', '1,500.50', '1 500'])(
    '"%s" não é valor',
    (text) => {
      expect(parseMoneyText(text)).toBeNaN()
    },
  )
})

describe('hasAtMostCents', () => {
  it('aceita até 2 casas, tolerando o ponto flutuante', () => {
    expect(hasAtMostCents(1500)).toBe(true)
    expect(hasAtMostCents(1500.5)).toBe(true)
    expect(hasAtMostCents(0.1 + 0.2)).toBe(true)
  })

  it('recusa mais de 2 casas e o que não é número finito', () => {
    expect(hasAtMostCents(1.555)).toBe(false)
    expect(hasAtMostCents(Number.NaN)).toBe(false)
    expect(hasAtMostCents(Number.POSITIVE_INFINITY)).toBe(false)
  })
})

describe('roundToCents', () => {
  it('arredonda nos centavos', () => {
    expect(roundToCents(0.1 + 0.2)).toBe(0.3)
    expect(roundToCents(1500.5)).toBe(1500.5)
    expect(roundToCents(2.005)).toBeCloseTo(2.01, 2)
  })
})
