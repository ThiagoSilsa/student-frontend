/**
 * Janela de páginas para o rodapé de uma lista paginada.
 *
 * Mora em `shared` porque a segunda lista paginada do produto — a fila de
 * aprovação da Maya — precisa exatamente da mesma regra que a de
 * destinatários de campanha, e uma cópia divergiria da outra no dia em que
 * uma fosse ajustada.
 */

/** Item da janela de paginação: um número de página ou um marcador de reticência. */
export type PaginationWindowItem = number | 'ellipsis'

/**
 * Janela de páginas exibida no rodapé de uma lista paginada.
 *
 * Mostra a página atual com `siblings` vizinhas de cada lado, presa às bordas:
 * perto do começo ou do fim a janela encosta no limite em vez de encolher.
 * A primeira e a última página ficam sempre visíveis, e o intervalo omitido
 * vira `'ellipsis'`. Ex.: página 5 de 10 →
 * `[1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]`.
 *
 * @param currentPage Página atual (1-based).
 * @param totalPages Total de páginas.
 * @param siblings Quantas páginas vizinhas de cada lado da atual.
 * @returns Números de página e reticências, na ordem de exibição.
 */
export function paginationWindow(
  currentPage: number,
  totalPages: number,
  siblings = 1,
): PaginationWindowItem[] {
  if (totalPages <= 1) return []

  const total = Math.floor(totalPages)
  const page = Math.min(Math.max(1, Math.floor(currentPage)), total)

  const windowSize = siblings * 2 + 1
  const start = Math.min(Math.max(page - siblings, 1), Math.max(1, total - windowSize + 1))
  const end = Math.min(total, start + windowSize - 1)

  const items: PaginationWindowItem[] = [1]

  // Intervalo omitido entre a primeira página e a janela.
  if (start > 2) items.push('ellipsis')

  for (let p = Math.max(start, 2); p <= end; p++) {
    items.push(p)
  }

  // Intervalo omitido entre a janela e a última página.
  if (end < total - 1) items.push('ellipsis')
  if (end < total) items.push(total)

  return items
}
