import { describe, expect, it } from 'vitest'

import { highlightParts } from './search-highlight.lib'

describe('highlightParts (regras de Aprendizado, §7.2)', () => {
  it('realça sem acento nem caixa, com as letras originais', () => {
    expect(highlightParts('A Licença dura 30 dias', 'licenca')).toEqual([
      { text: 'A ', match: false },
      { text: 'Licença', match: true },
      { text: ' dura 30 dias', match: false },
    ])
  })

  it('realça todas as ocorrências e tira o negrito', () => {
    expect(highlightParts('**dia** a dia', 'DIA')).toEqual([
      { text: 'dia', match: true },
      { text: ' a ', match: false },
      { text: 'dia', match: true },
    ])
  })

  it('sem termo, ou sem achar, devolve o texto inteiro', () => {
    expect(highlightParts('Texto', '')).toEqual([{ text: 'Texto', match: false }])
    expect(highlightParts('Texto', 'xyz')).toEqual([{ text: 'Texto', match: false }])
    expect(highlightParts('', 'x')).toEqual([])
  })

  it('o termo com espaços sobrando casa do mesmo jeito', () => {
    expect(highlightParts('prazo de 30 dias', '  30   dias ')).toEqual([
      { text: 'prazo de ', match: false },
      { text: '30 dias', match: true },
    ])
  })
})
