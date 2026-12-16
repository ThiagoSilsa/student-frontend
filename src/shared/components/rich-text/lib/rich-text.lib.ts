// Types
import type { RichInline, RichLine, RichParagraph } from '../types/rich-text.types'

/*
  Leitura do texto rico do conteúdo (regras de Questões, §5.2): parágrafos
  separados por linha em branco, quebras de linha simples, `**negrito**` e as
  figuras `[[fig:nome]]` ou `[[fig:nome|rótulo]]`. Outra marcação `[[...]]`
  que o sistema não conhece vira uma figura sem nome, que a tela desenha como
  "[figura]". Nada aqui gera HTML: a tela monta os elementos.
*/

/** Uma marcação `[[...]]` ou um negrito `**...**`. */
const TOKEN = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/

/** A figura: o nome e, depois da barra, o rótulo. */
const FIGURE = /^\[\[fig:([a-z0-9-]+)(?:\|(.*))?\]\]$/

/** Uma linha em branco (com espaços, ou não) separa parágrafos. */
const PARAGRAPH_BREAK = /\n[ \t]*\n/

/**
 * Lê uma linha em pedaços.
 *
 * @param line - A linha, sem quebra.
 * @returns Os pedaços, sem os de texto vazio.
 */
export function parseRichLine(line: string): RichLine {
  return line
    .split(TOKEN)
    .filter((part) => part !== '')
    .map((part): RichInline => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return { kind: 'bold', text: part.slice(2, -2) }
      }
      if (part.startsWith('[[') && part.endsWith(']]')) {
        const figure = FIGURE.exec(part)
        return figure
          ? { kind: 'figure', name: figure[1], label: figure[2] ?? null }
          : { kind: 'figure', name: '', label: null }
      }
      return { kind: 'text', text: part }
    })
}

/**
 * Lê o texto em parágrafos, linhas e pedaços.
 *
 * @param text - O texto do conteúdo.
 * @returns Os parágrafos; texto vazio dá nenhum.
 */
export function parseRichText(text: string): RichParagraph[] {
  const normalized = text.replace(/\r\n?/g, '\n').trim()
  if (normalized === '') return []
  return normalized
    .split(PARAGRAPH_BREAK)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '')
    .map((paragraph) => paragraph.split('\n').map(parseRichLine))
}

/**
 * O texto corrido, para prévias e nomes acessíveis: sem negrito, com a figura
 * trocada pelo rótulo dela (ou pelo texto de figura) e as quebras viradas em
 * espaço.
 *
 * @param text - O texto do conteúdo.
 * @param figurePlaceholder - O que escrever no lugar de uma figura sem rótulo.
 * @returns O texto em uma linha.
 */
export function richTextToPlain(text: string, figurePlaceholder: string): string {
  return parseRichText(text)
    .flat()
    .map((line) =>
      line
        .map((inline) =>
          inline.kind === 'figure' ? (inline.label ?? figurePlaceholder) : inline.text,
        )
        .join(''),
    )
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}
