import { describe, expect, it } from 'vitest'
import {
  foldForComparison,
  foldIgnoringSeparators,
  normalizeText,
  normalizeState,
} from './normalize'

// ---------------------------------------------------------------------------
// normalizeText
// ---------------------------------------------------------------------------
describe('normalizeText', () => {
  it('should return undefined for undefined', () => {
    expect(normalizeText(undefined)).toBeUndefined()
  })

  it('should return undefined for empty string', () => {
    expect(normalizeText('')).toBeUndefined()
  })

  it('should return undefined for whitespace-only string', () => {
    expect(normalizeText('   ')).toBeUndefined()
  })

  it('should trim and return non-empty text', () => {
    expect(normalizeText('  Niterói  ')).toBe('Niterói')
  })

  it('should return the same value for already trimmed text', () => {
    expect(normalizeText('São Paulo')).toBe('São Paulo')
  })
})

// ---------------------------------------------------------------------------
// normalizeState
// ---------------------------------------------------------------------------
describe('normalizeState', () => {
  it('should return undefined for undefined', () => {
    expect(normalizeState(undefined)).toBeUndefined()
  })

  it('should return undefined for empty string', () => {
    expect(normalizeState('')).toBeUndefined()
  })

  it('should return undefined for whitespace-only string', () => {
    expect(normalizeState('   ')).toBeUndefined()
  })

  it('should trim and uppercase a valid state', () => {
    expect(normalizeState('  rj  ')).toBe('RJ')
  })

  it('should uppercase lowercase input', () => {
    expect(normalizeState('sp')).toBe('SP')
  })

  it('should uppercase mixed case input', () => {
    expect(normalizeState('  rJ  ')).toBe('RJ')
  })
})

// ---------------------------------------------------------------------------
// foldForComparison
// ---------------------------------------------------------------------------
describe('foldForComparison', () => {
  it('should return an empty string for missing values', () => {
    expect(foldForComparison(undefined)).toBe('')
    expect(foldForComparison(null)).toBe('')
    expect(foldForComparison('   ')).toBe('')
  })

  it('should drop accents, case and repeated spaces', () => {
    expect(foldForComparison('  Lívia   Souza ')).toBe('livia souza')
  })

  it('should keep different texts different', () => {
    expect(foldForComparison('Pedro')).not.toBe(foldForComparison('Pedro Henrique'))
  })
})

// ---------------------------------------------------------------------------
// foldIgnoringSeparators
// ---------------------------------------------------------------------------
describe('foldIgnoringSeparators', () => {
  it('ignora acento, maiúscula e cada sequência de separadores', () => {
    expect(foldIgnoringSeparators('Ilha - Jardim Carioca')).toBe('ilha jardim carioca')
    expect(foldIgnoringSeparators('colegio-e-curso_centro')).toBe('colegio e curso centro')
    expect(foldIgnoringSeparators('  Niterói / Icaraí ')).toBe('niteroi icarai')
  })

  it('tira a marca combinante de fora do bloco dos acentos sem partir a palavra', () => {
    expect(foldIgnoringSeparators('Ca\u1DC4fe')).toBe('cafe')
  })

  it('mantém letras e números de qualquer escrita', () => {
    expect(foldIgnoringSeparators('Unidade 2')).toBe('unidade 2')
    expect(foldIgnoringSeparators('東京-校')).toBe('東京 校')
  })

  it('fica vazio quando ausente, em branco ou só com separadores', () => {
    expect(foldIgnoringSeparators(undefined)).toBe('')
    expect(foldIgnoringSeparators(null)).toBe('')
    expect(foldIgnoringSeparators('   ')).toBe('')
    expect(foldIgnoringSeparators('---')).toBe('')
    expect(foldIgnoringSeparators('📚')).toBe('')
  })
})
