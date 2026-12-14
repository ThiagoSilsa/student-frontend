// Types
import type { JsonToken } from '../types/json-block.types'

const PUNCTUATION = new Set(['{', '}', '[', ']', ',', ':'])
const LITERALS = ['true', 'false', 'null'] as const

/**
 * Divide o JSON indentado em trechos, para colorir cada um: a chave, o texto,
 * o número, o literal (`true`, `false`, `null`), a pontuação e o espaço. O
 * texto é o que `JSON.stringify` gera, então a leitura não confere a sintaxe;
 * as aspas escapadas dentro de um texto não o fecham. O texto acima de
 * `maxLength` volta num trecho só, sem cor.
 *
 * @param value O valor a mostrar.
 * @param maxLength O tamanho a partir do qual não colore. @default sem limite
 * @returns Os trechos, que juntos refazem o texto.
 */
export function tokenizeJson(value: unknown, maxLength = Infinity): JsonToken[] {
  const text = JSON.stringify(value, null, 2) ?? String(value)
  if (text.length > maxLength) return [{ kind: 'space', text }]
  const tokens: JsonToken[] = []
  let index = 0

  while (index < text.length) {
    const char = text[index]

    if (char === '"') {
      const end = closingQuote(text, index)
      const after = nextNonSpace(text, end)
      tokens.push({ kind: text[after] === ':' ? 'key' : 'string', text: text.slice(index, end) })
      index = end
      continue
    }

    if (PUNCTUATION.has(char)) {
      tokens.push({ kind: 'punctuation', text: char })
      index += 1
      continue
    }

    if (/\s/.test(char)) {
      const end = nextNonSpace(text, index)
      tokens.push({ kind: 'space', text: text.slice(index, end) })
      index = end
      continue
    }

    const literal = LITERALS.find((word) => text.startsWith(word, index))
    if (literal) {
      tokens.push({ kind: 'literal', text: literal })
      index += literal.length
      continue
    }

    const end = scalarEnd(text, index)
    tokens.push({ kind: 'number', text: text.slice(index, end) })
    index = end
  }

  return tokens
}

/** O índice logo depois das aspas que fecham o texto aberto em `start`. */
function closingQuote(text: string, start: number): number {
  let index = start + 1
  while (index < text.length) {
    if (text[index] === '\\') index += 2
    else if (text[index] === '"') return index + 1
    else index += 1
  }
  return text.length
}

/** O primeiro índice a partir de `start` que não é espaço. */
function nextNonSpace(text: string, start: number): number {
  let index = start
  while (index < text.length && /\s/.test(text[index])) index += 1
  return index
}

/** O fim de um número: até a pontuação ou o espaço seguintes. */
function scalarEnd(text: string, start: number): number {
  let index = start
  while (index < text.length && !PUNCTUATION.has(text[index]) && !/\s/.test(text[index])) {
    index += 1
  }
  return Math.max(index, start + 1)
}
