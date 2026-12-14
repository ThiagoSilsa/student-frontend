/**
 * Helpers para montar respostas simuladas.
 *
 * As respostas são `Response` de verdade — e não objetos soltos — para que
 * todo o tratamento que já existe no `BaseController` (status, content-type,
 * `blob`, texto, erro) continue valendo sem reimplementar nada no modo de
 * demonstração.
 *
 * A paginação mora aqui em duas formas: `paginate`, o recorte puro que os
 * construtores de dados usam antes de montar o corpo, e `paginateRows`, que lê
 * `limit`/`offset`/`all` direto da query para o handler responder.
 */

const JSON_HEADERS = { 'Content-Type': 'application/json' }

/** Resposta JSON com o corpo e o status pedidos. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })
}

/** Resposta de erro no formato que o app espera (`{ message }`). */
export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ message }, status)
}

/** Resposta sem conteúdo (204), como a API devolve em deleções. */
export function noContentResponse(): Response {
  return new Response(null, { status: 204 })
}

/** Página recortada de uma listagem mock, sem os campos extras de domínio. */
export interface MockPage<T> {
  data: T[]
  count: number
  offset: number
  limit: number
}

/**
 * Recorta uma lista como a API recorta: a página pedida, mais o total do
 * recorte inteiro.
 *
 * É a versão pura usada pelos **construtores** de dados (builders), antes de o
 * handler montar a resposta — devolver a lista completa faria a demonstração
 * nunca exercitar a troca de página.
 *
 * @param items - Lista completa já ordenada/filtrada.
 * @param offset - Início da página.
 * @param limit - Tamanho da página.
 * @returns Página e total.
 */
export function paginate<T>(
  items: readonly T[],
  offset: number,
  limit: number,
): { data: T[]; count: number } {
  return { data: items.slice(offset, offset + limit), count: items.length }
}

/**
 * Recorta uma lista como a API recorta: `limit`/`offset` da query (com o
 * atalho `all=true` para devolver tudo, usado por exportações), mais o total
 * do recorte inteiro. `extras` permite ao handler anexar campos do domínio
 * (ex.: `query_parameters` com os filtros que a tela aceita).
 */
export function paginateRows<T>(
  rows: readonly T[],
  search: URLSearchParams,
  extras: Record<string, unknown> = {},
): MockPage<T> & Record<string, unknown> {
  const everything = String(search.get('all') ?? '').toLowerCase() === 'true'
  const limit = everything ? rows.length : Math.max(1, Number(search.get('limit')) || 10)
  const offset = everything ? 0 : Math.max(0, Number(search.get('offset')) || 0)

  const page: MockPage<T> = {
    data: rows.slice(offset, offset + limit),
    count: rows.length,
    offset,
    limit,
  }
  return Object.assign(page, extras)
}

/**
 * Envelope vazio devolvido para GET sem rota declarada.
 *
 * A tela ainda não mapeada aparece vazia — honesta — em vez de vermelha, e
 * nunca chega a tocar a API real.
 */
export const EMPTY_LIST_ENVELOPE = {
  data: [],
  count: 0,
  offset: 0,
  limit: 0,
  query_parameters: [],
} as const
