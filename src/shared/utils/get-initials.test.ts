// Testing
import { describe, expect, it } from 'vitest'

// Util
import { getInitials } from './get-initials'

/*
  A regra canônica de iniciais da aplicação. Cada caso aqui é um comportamento
  que as telas dependem — e que não pode voltar a divergir entre uma tela e
  outra agora que esta é a única implementação.
*/
describe('getInitials', () => {
  it('nome composto usa a inicial da primeira e da última palavra', () => {
    expect(getInitials('Maria Aparecida Silva')).toBe('MS')
  })

  it('ignora as partículas de, da, do, dos e das', () => {
    expect(getInitials('Ana de Souza')).toBe('AS')
    expect(getInitials('João da Silva')).toBe('JS')
    expect(getInitials('Maria do Rosário')).toBe('MR')
    expect(getInitials('Pedro dos Santos')).toBe('PS')
    expect(getInitials('Lucas das Neves')).toBe('LN')
  })

  it('nome de uma palavra rende as duas primeiras letras', () => {
    expect(getInitials('Madonna')).toBe('MA')
    expect(getInitials('Nycolas')).toBe('NY')
  })

  it('acentos são preservados e a caixa baixa sobe para maiúscula', () => {
    expect(getInitials('joão silva')).toBe('JS')
    expect(getInitials('Álvaro Nunes')).toBe('ÁN')
    expect(getInitials('íris conceição')).toBe('ÍC')
  })

  it('string vazia, só espaços ou ausente não rende iniciais', () => {
    expect(getInitials('')).toBe('')
    expect(getInitials('   ')).toBe('')
    expect(getInitials(undefined)).toBe('')
  })

  it('um nome feito só de partículas não quebra', () => {
    expect(getInitials('de')).toBe('')
    expect(getInitials('das')).toBe('')
  })

  it('espaços sobrando não mudam o resultado', () => {
    expect(getInitials('  ana   souza  ')).toBe('AS')
  })
})
