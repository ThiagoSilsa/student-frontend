import { describe, expect, it } from 'vitest'

import { formatCivilDate, fromCivilDate, isCivilDate, toCivilDate } from './civil-date.lib'

const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
const LONG: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }

describe('formatCivilDate', () => {
  /*
    `new Date('2026-01-01')` é meia-noite em UTC: em fuso negativo a data
    exibida recuaria para 31/12, e o período começaria no ano anterior.
  */
  it('não recua o dia de uma data civil', () => {
    expect(formatCivilDate('2026-01-01', 'pt-BR', SHORT)).toBe('01/01/2026')
    expect(formatCivilDate('2026-01-01', 'pt-BR', LONG)).toBe('1 de janeiro de 2026')
  })

  it('formata o último dia do ano sem avançar', () => {
    expect(formatCivilDate('2026-12-31', 'pt-BR', SHORT)).toBe('31/12/2026')
  })

  it('acompanha o locale pedido', () => {
    expect(formatCivilDate('2026-08-31', 'en-US', LONG)).toBe('August 31, 2026')
  })

  it('devolve o próprio valor quando não é uma data', () => {
    // "Invalid Date" na tela é pior do que o campo vazio que a originou.
    expect(formatCivilDate('', 'pt-BR', SHORT)).toBe('')
    expect(formatCivilDate('sem data', 'pt-BR', SHORT)).toBe('sem data')
  })

  it('trata instante ISO completo como instante, e não como data civil', () => {
    expect(formatCivilDate('2026-08-31T12:00:00.000Z', 'pt-BR', LONG)).toBe('31 de agosto de 2026')
  })
})

describe('toCivilDate', () => {
  it('usa as partes locais, e não a conversão para UTC', () => {
    // `toISOString()` viraria 2026-08-05 em qualquer fuso negativo, e quem
    // escolhesse "hoje" às 22h mandaria amanhã para a API.
    expect(toCivilDate(new Date(2026, 7, 4, 22, 0))).toBe('2026-08-04')
  })
  it('não recua o dia no começo da manhã, em fuso positivo', () => {
    /*
      O caso espelho do de cima: em fuso positivo o dia UTC ainda é o anterior, e
      a conversão daria ontem. Com os dois, a prova de que a conta usa as partes
      locais vale em **qualquer** fuso — sozinho, o caso das 22h passa por
      acidente num runner em UTC ou a leste de Greenwich, que é onde um erro aqui
      não apareceria.
    */
    expect(toCivilDate(new Date(2026, 7, 4, 1, 0))).toBe('2026-08-04')
  })
  it('preenche mês e dia com zero à esquerda', () => {
    expect(toCivilDate(new Date(2026, 0, 9))).toBe('2026-01-09')
  })
})

describe('fromCivilDate', () => {
  it('lê a data como local, à meia-noite', () => {
    // `new Date('2026-03-01')` é meia-noite em UTC, que em fuso negativo cai no
    // dia 28/02 — e o calendário marcaria o dia errado.
    const date = fromCivilDate('2026-03-01')

    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(2)
    expect(date.getDate()).toBe(1)
    expect(date.getHours()).toBe(0)
  })

  it('faz o caminho de volta de `toCivilDate`', () => {
    expect(toCivilDate(fromCivilDate('2026-08-04'))).toBe('2026-08-04')
  })
})

describe('isCivilDate', () => {
  it('aceita a data civil que existe', () => {
    expect(isCivilDate('2026-02-28')).toBe(true)
    expect(isCivilDate('2024-02-29')).toBe(true)
  })

  it('recusa o que não está no formato civil', () => {
    expect(isCivilDate('04/08/2026')).toBe(false)
    expect(isCivilDate('2026-8-4')).toBe(false)
    expect(isCivilDate('hoje')).toBe(false)
    expect(isCivilDate('2026-08-04T12:00:00.000Z')).toBe(false)
    expect(isCivilDate('')).toBe(false)
  })

  it('recusa a data que existe no formato e não no calendário', () => {
    // `2026-02-31` viraria 3 de março em silêncio, e o recorte sairia errado —
    // é a mesma conferência que o backend faz antes de virar SQL.
    expect(isCivilDate('2026-02-31')).toBe(false)
    expect(isCivilDate('2026-13-01')).toBe(false)
  })
})
