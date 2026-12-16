// Utils
import { foldForComparison } from '#/shared/utils/normalize'

/*
  O realce do termo buscado (regras de Aprendizado, §7.2): o texto sem a
  marca de negrito, dividido em pedaços, com o termo achado sem acento nem
  caixa. Cada letra do texto é comparada na forma reduzida dela, para o
  pedaço realçado sair com as letras originais ("Licença" acha "licenca").
*/

/** Um pedaço do texto, realçado ou não. */
export type HighlightPart = { text: string; match: boolean }

/** A letra na forma de comparação: sem acento e em caixa baixa. */
function foldChar(char: string): string {
  return char.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/**
 * Divide o texto nos pedaços que casam com o termo e nos que não casam.
 *
 * @param text - O texto do ponto, com ou sem `**negrito**`.
 * @param query - O termo buscado.
 * @returns Os pedaços, na ordem; sem termo, o texto inteiro sem realce.
 */
export function highlightParts(text: string, query: string): HighlightPart[] {
  const plain = text.replace(/\*\*/g, '')
  const needle = foldForComparison(query)
  if (needle === '' || plain === '') return plain === '' ? [] : [{ text: plain, match: false }]

  const chars = [...plain]
  // A forma reduzida do texto e, para cada letra dela, a letra original.
  let folded = ''
  const origin: number[] = []
  chars.forEach((char, index) => {
    for (const piece of foldChar(char)) {
      folded += piece
      origin.push(index)
    }
  })

  const parts: HighlightPart[] = []
  let cursor = 0
  let found = folded.indexOf(needle)
  while (found !== -1) {
    const start = origin[found]
    const end = origin[found + needle.length - 1] + 1
    if (start >= cursor) {
      if (start > cursor) parts.push({ text: chars.slice(cursor, start).join(''), match: false })
      parts.push({ text: chars.slice(start, end).join(''), match: true })
      cursor = end
    }
    found = folded.indexOf(needle, found + needle.length)
  }
  if (cursor < chars.length) parts.push({ text: chars.slice(cursor).join(''), match: false })
  return parts
}
