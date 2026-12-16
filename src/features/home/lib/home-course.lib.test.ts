import { describe, expect, it } from 'vitest'

import { formatSalary, showsImportantDates } from './home-course.lib'

describe('formatSalary', () => {
  it('escreve os centavos em reais, no idioma da tela (regras do Início, §2.3)', () => {
    expect(formatSalary(387227, 'pt-BR').replace(/\s/g, ' ')).toBe('R$ 3.872,27')
    expect(formatSalary(317296, 'en-US')).toBe('R$3,172.96')
  })
})

describe('showsImportantDates', () => {
  it('mostra as datas só no concurso, e não no curso livre (§2.5)', () => {
    expect(showsImportantDates({ kind: 'contest' })).toBe(true)
    expect(showsImportantDates({ kind: 'free' })).toBe(false)
  })
})
