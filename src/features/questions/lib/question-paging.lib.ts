/*
  As páginas de questões (regras de Questões, §3.8, §4.10 a §4.12): quantas
  páginas o recorte tem, qual abrir, onde fica uma questão e qual questão da
  página está ativa para os atalhos. Funções puras.
*/

/**
 * Quantas páginas o recorte tem; ao menos 1.
 *
 * @param total - Quantas questões o recorte tem.
 * @param pageSize - Quantas questões por página.
 * @returns O número de páginas.
 */
export function pageCountOf(total: number, pageSize: number): number {
  if (total <= 0 || pageSize <= 0) return 1
  return Math.ceil(total / pageSize)
}

/**
 * A página a abrir (§3.8): a pedida, ou a 1 quando não vale; além da última,
 * a última. Sem o total, a pedida.
 *
 * @param page - A página do endereço, a partir de 1.
 * @param pageCount - Quantas páginas o recorte tem, se já se sabe.
 * @returns A página válida.
 */
export function clampPage(page: number | undefined, pageCount: number | undefined): number {
  const wanted = page && Number.isInteger(page) && page > 0 ? page : 1
  if (pageCount === undefined) return wanted
  return Math.min(wanted, Math.max(1, pageCount))
}

/**
 * O `offset` da página, para a consulta.
 *
 * @param page - A página, a partir de 1.
 * @param pageSize - Quantas questões por página.
 * @returns O `offset`.
 */
export function pageOffsetOf(page: number, pageSize: number): number {
  return (Math.max(1, page) - 1) * pageSize
}

/**
 * A página que tem a questão de uma posição (§3.8, o link com `?position=`).
 *
 * @param position - A posição no recorte, a partir de 1.
 * @param pageSize - Quantas questões por página.
 * @returns A página.
 */
export function pageOfPosition(position: number, pageSize: number): number {
  return Math.floor((Math.max(1, position) - 1) / pageSize) + 1
}

/**
 * A página depois de trocar o tamanho (§3.8): a que tem a primeira questão
 * da página aberta.
 *
 * @param page - A página aberta.
 * @param from - O tamanho de antes.
 * @param to - O tamanho novo.
 * @returns A página no tamanho novo.
 */
export function pageAfterResize(page: number, from: number, to: number): number {
  return pageOfPosition(pageOffsetOf(page, from) + 1, to)
}

/**
 * As posições da primeira e da última questão da página (§4.12).
 *
 * @param page - A página.
 * @param pageSize - Quantas questões por página.
 * @param total - Quantas questões o recorte tem.
 * @returns A primeira e a última posição, a partir de 1.
 */
export function pageRangeOf(
  page: number,
  pageSize: number,
  total: number,
): { first: number; last: number } {
  const first = pageOffsetOf(page, pageSize) + 1
  return { first: Math.min(first, Math.max(total, 1)), last: Math.min(first + pageSize - 1, total) }
}

/**
 * A questão ativa da página (§4.11): a escolhida, se está na página; senão,
 * a primeira.
 *
 * @param ids - As questões da página, na ordem.
 * @param activeId - A questão escolhida, ou `null`.
 * @returns A ativa, ou `null` na página vazia.
 */
export function resolveActiveQuestion(
  ids: readonly string[],
  activeId: string | null,
): string | null {
  if (activeId !== null && ids.includes(activeId)) return activeId
  return ids[0] ?? null
}

/**
 * A questão seguinte da página, para o `Enter` na questão respondida (§4.11).
 *
 * @param ids - As questões da página, na ordem.
 * @param activeId - A questão ativa.
 * @returns A seguinte, ou `null` na última da página.
 */
export function nextQuestionOnPage(ids: readonly string[], activeId: string | null): string | null {
  const index = activeId === null ? -1 : ids.indexOf(activeId)
  if (index < 0) return null
  return ids[index + 1] ?? null
}
