import { describe, expect, it } from 'vitest'

// Lib
import { tokenizeJson } from './json-block.lib'

describe('tokenizeJson', () => {
  it('os trechos juntos refazem o JSON indentado', () => {
    const value = { leadgen_id: '123', created_time: 1762350000, list: [true, null, -1.5e3] }

    const text = tokenizeJson(value)
      .map((token) => token.text)
      .join('')

    expect(text).toBe(JSON.stringify(value, null, 2))
  })

  it('separa a chave do texto, do número, do literal e da pontuação', () => {
    const kinds = tokenizeJson({ ad_id: '120', count: 2, ok: false, none: null })
      .filter((token) => token.kind !== 'space')
      .map((token) => [token.kind, token.text])

    expect(kinds).toEqual([
      ['punctuation', '{'],
      ['key', '"ad_id"'],
      ['punctuation', ':'],
      ['string', '"120"'],
      ['punctuation', ','],
      ['key', '"count"'],
      ['punctuation', ':'],
      ['number', '2'],
      ['punctuation', ','],
      ['key', '"ok"'],
      ['punctuation', ':'],
      ['literal', 'false'],
      ['punctuation', ','],
      ['key', '"none"'],
      ['punctuation', ':'],
      ['literal', 'null'],
      ['punctuation', '}'],
    ])
  })

  it('a aspa escapada não fecha o texto, e o texto com dois-pontos não vira chave', () => {
    const tokens = tokenizeJson(['diz "oi": tchau', 'a\\b'])
      .filter((token) => token.kind === 'string')
      .map((token) => token.text)

    expect(tokens).toEqual(['"diz \\"oi\\": tchau"', '"a\\\\b"'])
  })

  it('acima do limite, volta num trecho só, sem cor', () => {
    const value = { body: 'x'.repeat(50) }
    expect(tokenizeJson(value, 20)).toEqual([
      { kind: 'space', text: JSON.stringify(value, null, 2) },
    ])
  })

  it('o texto solto na raiz é texto, não chave', () => {
    expect(tokenizeJson('true')).toEqual([{ kind: 'string', text: '"true"' }])
  })
})
