import { describe, expect, it } from 'vitest'

import {
  canSaveName,
  dataExportFileName,
  formatPrice,
  isDeleteConfirmed,
  lastAccessDay,
  parseBoundedInt,
  resolveAccountSection,
} from './account.lib'

describe('resolveAccountSection (regras de conta e privacidade, §2.1)', () => {
  it('aceita as seções e abre o Perfil no resto', () => {
    expect(resolveAccountSection('privacy')).toBe('privacy')
    expect(resolveAccountSection('x')).toBe('profile')
    expect(resolveAccountSection(undefined)).toBe('profile')
  })
})

describe('canSaveName (§3.1)', () => {
  it('pede de 2 a 80 caracteres e um nome diferente do atual', () => {
    expect(canSaveName('  Ana  ', 'Maria')).toBe(true)
    expect(canSaveName('Maria ', 'Maria')).toBe(false)
    expect(canSaveName(' A ', 'Maria')).toBe(false)
    expect(canSaveName('x'.repeat(81), 'Maria')).toBe(false)
    expect(canSaveName('x'.repeat(80), 'Maria')).toBe(true)
  })
})

describe('parseBoundedInt (§4)', () => {
  const limits = { min: 5, max: 200 }
  it('aceita inteiros dentro dos limites', () => {
    expect(parseBoundedInt('20', limits)).toBe(20)
    expect(parseBoundedInt(' 5 ', limits)).toBe(5)
    expect(parseBoundedInt('200', limits)).toBe(200)
  })

  it('recusa fora dos limites, decimal, vazio e texto', () => {
    expect(parseBoundedInt('4', limits)).toBeNull()
    expect(parseBoundedInt('201', limits)).toBeNull()
    expect(parseBoundedInt('20.5', limits)).toBeNull()
    expect(parseBoundedInt('', limits)).toBeNull()
    expect(parseBoundedInt('vinte', limits)).toBeNull()
    expect(parseBoundedInt('-10', limits)).toBeNull()
  })
})

describe('isDeleteConfirmed (§7.2)', () => {
  it('libera só com a palavra, sem diferença de caixa', () => {
    expect(isDeleteConfirmed('EXCLUIR')).toBe(true)
    expect(isDeleteConfirmed(' excluir ')).toBe(true)
    expect(isDeleteConfirmed('excluí')).toBe(false)
    expect(isDeleteConfirmed('')).toBe(false)
  })
})

describe('lastAccessDay (§6.3)', () => {
  it('o último dia é o anterior à renovação', () => {
    expect(lastAccessDay('2027-01-14T03:00:00.000Z')).toBe('2027-01-13')
  })
})

describe('dataExportFileName e formatPrice (§6.1 e §7.1)', () => {
  it('nomeia o arquivo pelo dia', () => {
    expect(dataExportFileName('2026-12-14T15:00:00.000Z')).toBe(
      'techlithy-estudos-meus-dados-2026-12-14.json',
    )
  })

  it('usa o dia de Brasília, e não o de Greenwich', () => {
    // 22h30 de 14/12 em Brasília.
    expect(dataExportFileName('2026-12-15T01:30:00.000Z')).toBe(
      'techlithy-estudos-meus-dados-2026-12-14.json',
    )
  })

  it('formata o valor na língua da tela', () => {
    expect(formatPrice(2990, 'pt-BR').replace(/\s/g, ' ')).toBe('R$ 29,90')
    expect(formatPrice(2990, 'en-US')).toBe('R$29.90')
  })
})
