// Constants
import { ACCURACY_BANDS } from '../constants/performance.constants'

/*
  O gráfico "Taxa de acerto por disciplina" (regras de Desempenho, §4.16;
  D61): a ordem das barras e os nomes do eixo em até duas linhas.
*/

/** O que uma linha precisa para entrar na ordem do gráfico. */
type ChartLine = { correct: number; answered: number }

/** Onde a linha cai: com resposta suficiente, com poucas, ou sem nenhuma. */
function groupOf(line: ChartLine): number {
  if (line.answered === 0) return 2
  return line.answered < ACCURACY_BANDS.minAnswers ? 1 : 0
}

/**
 * A ordem das barras (§4.16): pela taxa de acerto, da maior para a menor; no
 * empate, mais respostas primeiro, e depois a ordem recebida (a da
 * classificação). As linhas com "Poucas respostas" (§4.3) vêm depois, pelo
 * mesmo critério, e as sem resposta por último. Não muda a lista recebida.
 *
 * @param rows - As linhas, na ordem da classificação.
 * @returns Uma lista nova, na ordem do gráfico.
 */
export function accuracyChartOrder<T extends ChartLine>(rows: readonly T[]): T[] {
  // `sort` é estável: o empate completo mantém a ordem da classificação.
  return [...rows].sort((a, b) => {
    const group = groupOf(a) - groupOf(b)
    if (group !== 0) return group
    // Sem dividir: a/b > c/d ⇔ a·d > c·b (as linhas comparadas aqui têm resposta, ou nenhuma tem).
    const rate = b.correct * a.answered - a.correct * b.answered
    if (rate !== 0) return rate
    return b.answered - a.answered
  })
}

/**
 * As barras do gráfico (§4.16 e §4.18): as disciplinas na ordem do gráfico e,
 * com curso, a barra "Fora do edital" sempre no fim, fora da ordem pela taxa.
 *
 * @param rows - As disciplinas, na ordem da tabela.
 * @param trailing - A linha "Fora do edital", ou nulo sem ela.
 * @returns Uma lista nova, na ordem das barras.
 */
export function accuracyChartRows<T extends ChartLine>(
  rows: readonly T[],
  trailing: T | null,
): T[] {
  const ordered = accuracyChartOrder(rows)
  return trailing ? [...ordered, trailing] : ordered
}

/**
 * O nome no eixo em até `maxLines` linhas inteiras (§4.16): quebra entre as
 * palavras, sem cortar uma palavra que cabe numa linha; o que sobra depois da
 * última linha termina com reticências. O nome inteiro fica no tooltip, no
 * título do nome e na tabela.
 *
 * @param name - O nome da disciplina.
 * @param maxChars - Quantas letras cabem numa linha.
 * @param maxLines - Quantas linhas o nome pode ocupar.
 * @returns As linhas, ao menos uma.
 */
export function wrapAxisLabel(name: string, maxChars: number, maxLines = 2): string[] {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length <= maxChars || !current) {
      current = next
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  if (lines.length === 0) return ['']

  const kept = lines.slice(0, maxLines)
  const overflow = lines.length > maxLines
  const lastIndex = kept.length - 1
  const last = overflow ? `${kept[lastIndex]} ${lines.slice(maxLines).join(' ')}` : kept[lastIndex]
  kept[lastIndex] = truncate(last, maxChars, overflow)
  // Uma palavra maior que a linha, antes da última, também é cortada.
  return kept.map((line, index) => (index === lastIndex ? line : truncate(line, maxChars, false)))
}

/** Corta a linha com reticências quando passa do limite, ou quando sobrou texto. */
function truncate(line: string, maxChars: number, force: boolean): string {
  if (line.length <= maxChars && !force) return line
  return `${line.slice(0, maxChars - 1).trimEnd()}…`
}
