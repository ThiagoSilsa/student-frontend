import { describe, expect, it } from 'vitest'

// Lib
import {
  formatCivilDayMonth,
  formatDateTime,
  formatDayMonthYear,
  splitDateAndTime,
  splitDayMonthAndTime,
} from './format-date.lib'

describe('formatDateTime', () => {
  /*
    As asserções não olham o texto formatado, e sim o que ele deixa de refletir.
    O formato depende do locale do ambiente — `en-US` escreve `02:30 PM` e
    `pt-BR` escreve `14:30` —, então comparar com uma string fixa testaria a
    máquina que roda o teste, não a regra.
  */

  it('não muda quando só os segundos mudam', () => {
    // É o defeito original dito de outro jeito: com segundos no formato, estas
    // duas datas apareceriam diferentes na tabela de histórico.
    const at07 = new Date(2026, 7, 1, 14, 30, 7)
    const at59 = new Date(2026, 7, 1, 14, 30, 59)

    expect(formatDateTime(at07)).toBe(formatDateTime(at59))
  })

  it('muda quando o minuto muda — a asserção acima não passa por descuido', () => {
    const at30 = new Date(2026, 7, 1, 14, 30)
    const at31 = new Date(2026, 7, 1, 14, 31)

    expect(formatDateTime(at30)).not.toBe(formatDateTime(at31))
  })

  it('perde os segundos que o `toLocaleString` cru mostraria', () => {
    const value = new Date(2026, 7, 1, 14, 30, 7)

    expect(formatDateTime(value)).not.toBe(value.toLocaleString())
  })

  it('aceita texto ISO e Date, com o mesmo resultado', () => {
    const value = new Date(2026, 7, 1, 14, 30)

    expect(formatDateTime(value.toISOString())).toBe(formatDateTime(value))
  })

  it('preenche dia e mês com zero à esquerda', () => {
    const formatted = formatDateTime(new Date(2026, 0, 5, 9, 4))

    expect(formatted).toContain('05')
    expect(formatted).toContain('01')
  })
})

describe('splitDayMonthAndTime', () => {
  it('separa dia/mês e horário, sem ano nem segundos', () => {
    const instant = new Date(2026, 10, 2, 8, 15, 42).toISOString()
    expect(splitDayMonthAndTime(instant, 'pt-BR')).toEqual({ day: '02/11', time: '08:15' })
  })
})

describe('splitDateAndTime', () => {
  it('separa o dia com o ano e o horário, sem os segundos, no idioma da tela', () => {
    const instant = new Date(2026, 10, 18, 15, 42, 7).toISOString()
    expect(splitDateAndTime(instant, 'pt-BR')).toEqual({ date: '18/11/2026', time: '15:42' })
  })
})

describe('formatCivilDayMonth', () => {
  it('mostra o dia e o mês da data civil, sem fuso', () => {
    expect(formatCivilDayMonth('2026-11-01', 'pt-BR')).toBe('01/11')
  })

  it('devolve o texto quando não é uma data', () => {
    expect(formatCivilDayMonth('amanhã', 'pt-BR')).toBe('amanhã')
  })
})

describe('formatDayMonthYear', () => {
  it('escreve só o dia do instante, no idioma de quem lê', () => {
    expect(formatDayMonthYear('2026-11-07T12:00:00.000Z', 'pt-BR')).toBe('07/11/2026')
    expect(formatDayMonthYear('2026-11-07T12:00:00.000Z', 'en-US')).toBe('11/07/2026')
  })

  it('não recua o dia de uma data civil', () => {
    expect(formatDayMonthYear('2026-01-01', 'pt-BR')).toBe('01/01/2026')
  })

  it('sem data, devolve null', () => {
    expect(formatDayMonthYear(null, 'pt-BR')).toBeNull()
    expect(formatDayMonthYear(undefined, 'pt-BR')).toBeNull()
  })

  it('o que não é data passa como veio, em vez de "Invalid Date"', () => {
    expect(formatDayMonthYear('ontem', 'pt-BR')).toBe('ontem')
    expect(formatDayMonthYear('', 'pt-BR')).toBe('')
  })
})
