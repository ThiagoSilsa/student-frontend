import { describe, expect, it } from 'vitest'

import {
  clampPage,
  nextQuestionOnPage,
  pageAfterResize,
  pageCountOf,
  pageOfPosition,
  pageOffsetOf,
  pageRangeOf,
  resolveActiveQuestion,
} from './question-paging.lib'

describe('pageCountOf (regras de Questões, §4.12)', () => {
  it('arredonda para cima e nunca dá menos de 1', () => {
    expect(pageCountOf(120, 20)).toBe(6)
    expect(pageCountOf(121, 20)).toBe(7)
    expect(pageCountOf(3, 5)).toBe(1)
    expect(pageCountOf(0, 20)).toBe(1)
    expect(pageCountOf(10, 0)).toBe(1)
  })
})

describe('clampPage (§3.8)', () => {
  it('a página que não vale abre a 1', () => {
    expect(clampPage(undefined, 6)).toBe(1)
    expect(clampPage(0, 6)).toBe(1)
    expect(clampPage(-2, 6)).toBe(1)
    expect(clampPage(2.5, 6)).toBe(1)
  })

  it('além da última, a última; sem o total, a pedida', () => {
    expect(clampPage(9, 6)).toBe(6)
    expect(clampPage(3, 6)).toBe(3)
    expect(clampPage(9, undefined)).toBe(9)
    expect(clampPage(4, 0)).toBe(1)
  })
})

describe('pageOffsetOf e pageOfPosition (§3.8)', () => {
  it('o offset da página e a página de uma posição', () => {
    expect(pageOffsetOf(1, 20)).toBe(0)
    expect(pageOffsetOf(3, 5)).toBe(10)
    expect(pageOffsetOf(0, 5)).toBe(0)
    expect(pageOfPosition(1, 20)).toBe(1)
    expect(pageOfPosition(20, 20)).toBe(1)
    expect(pageOfPosition(21, 20)).toBe(2)
    expect(pageOfPosition(37, 10)).toBe(4)
    expect(pageOfPosition(0, 10)).toBe(1)
  })
})

describe('pageAfterResize (§3.8)', () => {
  it('mantém na tela a primeira questão da página aberta', () => {
    // Página 2 com 20 (21 a 40) → com 5, a página 5 (21 a 25).
    expect(pageAfterResize(2, 20, 5)).toBe(5)
    // Página 5 com 5 (21 a 25) → com 20, a página 2.
    expect(pageAfterResize(5, 5, 20)).toBe(2)
    // Página 4 com 5 (16 a 20) → com 10, a página 2 (11 a 20).
    expect(pageAfterResize(4, 5, 10)).toBe(2)
    expect(pageAfterResize(1, 20, 5)).toBe(1)
  })
})

describe('pageRangeOf (§4.12)', () => {
  it('a primeira e a última posição da página, sem passar do total', () => {
    expect(pageRangeOf(2, 20, 120)).toEqual({ first: 21, last: 40 })
    expect(pageRangeOf(7, 20, 121)).toEqual({ first: 121, last: 121 })
    expect(pageRangeOf(1, 20, 3)).toEqual({ first: 1, last: 3 })
  })
})

describe('questão ativa (§4.11)', () => {
  const ids = ['a', 'b', 'c']

  it('a escolhida, se está na página; senão, a primeira', () => {
    expect(resolveActiveQuestion(ids, 'b')).toBe('b')
    expect(resolveActiveQuestion(ids, 'z')).toBe('a')
    expect(resolveActiveQuestion(ids, null)).toBe('a')
    expect(resolveActiveQuestion([], null)).toBeNull()
  })

  it('a seguinte da página, e nenhuma depois da última', () => {
    expect(nextQuestionOnPage(ids, 'a')).toBe('b')
    expect(nextQuestionOnPage(ids, 'c')).toBeNull()
    expect(nextQuestionOnPage(ids, 'z')).toBeNull()
    expect(nextQuestionOnPage(ids, null)).toBeNull()
  })
})
