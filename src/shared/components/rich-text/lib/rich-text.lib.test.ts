import { describe, expect, it } from 'vitest'

import { parseRichLine, parseRichText, richTextToPlain } from './rich-text.lib'

describe('parseRichLine', () => {
  it('separa texto, negrito e figura', () => {
    expect(parseRichLine('Use **Ctrl** + [[fig:tecla-windows]] agora')).toEqual([
      { kind: 'text', text: 'Use ' },
      { kind: 'bold', text: 'Ctrl' },
      { kind: 'text', text: ' + ' },
      { kind: 'figure', name: 'tecla-windows', label: null },
      { kind: 'text', text: ' agora' },
    ])
  })

  it('lê o rótulo da figura depois da barra', () => {
    expect(parseRichLine('[[fig:wordart|Inserir WordArt]]')).toEqual([
      { kind: 'figure', name: 'wordart', label: 'Inserir WordArt' },
    ])
  })

  it('trata marcação desconhecida como figura sem nome', () => {
    expect(parseRichLine('Veja [[planilha]].')).toEqual([
      { kind: 'text', text: 'Veja ' },
      { kind: 'figure', name: '', label: null },
      { kind: 'text', text: '.' },
    ])
  })

  it('deixa como texto o asterisco solto e o negrito vazio', () => {
    expect(parseRichLine('2 * 3 = 6 e ****')).toEqual([{ kind: 'text', text: '2 * 3 = 6 e ****' }])
  })

  it('linha vazia não tem pedaço', () => {
    expect(parseRichLine('')).toEqual([])
  })
})

describe('parseRichText', () => {
  it('divide em parágrafos pela linha em branco e em linhas pela quebra simples', () => {
    const paragraphs = parseRichText('Leia o texto.\n\nronda s.f.\n1. Percurso.\n \nAssinale:')

    expect(paragraphs).toHaveLength(3)
    expect(paragraphs[1]).toEqual([
      [{ kind: 'text', text: 'ronda s.f.' }],
      [{ kind: 'text', text: '1. Percurso.' }],
    ])
  })

  it('aceita a quebra do Windows e ignora as pontas em branco', () => {
    expect(parseRichText('\r\n A\r\nB \r\n')).toEqual([
      [[{ kind: 'text', text: 'A' }], [{ kind: 'text', text: 'B' }]],
    ])
  })

  it('texto vazio ou só com espaço não tem parágrafo', () => {
    expect(parseRichText('')).toEqual([])
    expect(parseRichText(' \n\n ')).toEqual([])
  })
})

describe('richTextToPlain', () => {
  it('junta em uma linha, sem negrito, com a figura pelo rótulo ou pelo texto dado', () => {
    expect(
      richTextToPlain('Use **Ctrl**\n+ [[fig:tecla-windows]]\n\n[[fig:x|Botão]]', '[figura]'),
    ).toBe('Use Ctrl + [figura] Botão')
  })

  it('texto vazio fica vazio', () => {
    expect(richTextToPlain('', '[figura]')).toBe('')
  })
})
