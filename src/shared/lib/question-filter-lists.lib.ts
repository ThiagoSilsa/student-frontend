/*
  Os filtros de Questões como listas (regras de Questões, §3.9 e §3.11;
  decisão D36 do plano; ADR 0002, adendo de 2026-12-15). Ficam em `shared`
  porque Questões (endereço, consulta e rota de mock) e Cadernos (o caderno
  por filtro, gravado e enviado) leem e escrevem o mesmo formato, sem que uma
  feature importe a outra.
*/

/** Os filtros, com o nome no plural, na ordem do painel (regras de Questões, §3.1). */
export const QUESTION_FILTER_KEYS = [
  'disciplineIds',
  'topicIds',
  'subtopicIds',
  'origins',
  'boards',
  'years',
  'difficulties',
  'formats',
  'statuses',
] as const

/** O nome de um filtro. */
export type QuestionFilterListKey = (typeof QUESTION_FILTER_KEYS)[number]

/** Os filtros como listas de texto, só os que têm valor. */
export type QuestionFilterLists = Partial<Record<QuestionFilterListKey, string[]>>

/**
 * O nome de cada filtro antes da D36, no singular e com um valor só (§3.11):
 * os links antigos e os cadernos gravados antes usam este nome.
 */
export const LEGACY_QUESTION_FILTER_KEYS: Readonly<Record<string, QuestionFilterListKey>> = {
  disciplineId: 'disciplineIds',
  topicId: 'topicIds',
  subtopicId: 'subtopicIds',
  origin: 'origins',
  board: 'boards',
  year: 'years',
  difficulty: 'difficulties',
  format: 'formats',
  status: 'statuses',
}

/**
 * Se o endereço ainda usa o nome antigo de algum filtro (§3.11): o endereço
 * assim é reescrito no formato novo.
 *
 * @param search - O endereço cru, antes da leitura.
 * @returns Verdadeiro se algum nome é do formato antigo.
 */
export function hasLegacyQuestionFilterNames(search: object): boolean {
  return Object.keys(search).some((name) => Object.hasOwn(LEGACY_QUESTION_FILTER_KEYS, name))
}

/**
 * O endereço sem os nomes antigos de filtro (§3.11). O roteador passa adiante
 * os nomes que a leitura não conhece; sem tirar os antigos, a reescrita não
 * terminaria.
 *
 * @param search - O endereço já lido, com os filtros no formato novo.
 * @returns O mesmo endereço, sem nenhum nome antigo.
 */
export function withoutLegacyQuestionFilterNames<T extends object>(search: T): T {
  return Object.fromEntries(
    Object.entries(search).filter(([name]) => !Object.hasOwn(LEGACY_QUESTION_FILTER_KEYS, name)),
  ) as T
}

/** Se o nome é de um filtro, no formato novo ou no antigo. */
export function isQuestionFilterName(name: string): boolean {
  return (
    (QUESTION_FILTER_KEYS as readonly string[]).includes(name) ||
    Object.hasOwn(LEGACY_QUESTION_FILTER_KEYS, name)
  )
}

/**
 * Um valor de filtro como lista de textos (§3.11): um texto ou um número
 * viram lista de um; a lista perde os vazios, o que não é texto nem número e
 * as repetições. O roteador lê `?year=2026` como número, por isso o número
 * vale.
 *
 * @param value - O valor como chegou (do endereço, do store ou do corpo).
 * @returns Os textos, na ordem em que vieram.
 */
export function toFilterList(value: unknown): string[] {
  const items = Array.isArray(value) ? value : [value]
  const texts = items.flatMap((item) => {
    if (typeof item === 'number' && Number.isFinite(item)) return [String(item)]
    if (typeof item === 'string' && item.trim() !== '') return [item]
    return []
  })
  return [...new Set(texts)]
}

/**
 * Os filtros de um registro no formato novo, aceitando o antigo (§3.11): o
 * nome no singular vira o do plural, e o valor único vira lista. Quando o
 * mesmo filtro vem nos dois nomes, as listas se juntam. Nomes que não são de
 * filtro saem, e o filtro sem valor também.
 *
 * @param record - Os filtros como chegaram (endereço, caderno gravado ou envio).
 * @returns Os filtros como listas, na ordem do painel.
 */
export function toQuestionFilterLists(
  record: Readonly<Record<string, unknown>>,
): QuestionFilterLists {
  const merged = new Map<QuestionFilterListKey, string[]>()
  for (const [name, value] of Object.entries(record)) {
    const key = (QUESTION_FILTER_KEYS as readonly string[]).includes(name)
      ? (name as QuestionFilterListKey)
      : LEGACY_QUESTION_FILTER_KEYS[name]
    if (!key) continue
    merged.set(key, [...(merged.get(key) ?? []), ...toFilterList(value)])
  }
  const lists: QuestionFilterLists = {}
  for (const key of QUESTION_FILTER_KEYS) {
    const values = [...new Set(merged.get(key) ?? [])]
    if (values.length > 0) lists[key] = values
  }
  return lists
}

/**
 * Acrescenta os filtros à consulta, repetindo o nome para cada valor (ADR
 * 0002, adendo de 2026-12-15): `topicIds=A&topicIds=B`.
 *
 * @param query - A consulta, que recebe os filtros.
 * @param filters - Os filtros como listas.
 */
export function appendQuestionFilterQuery(
  query: URLSearchParams,
  filters: Readonly<Partial<Record<QuestionFilterListKey, readonly string[]>>>,
): void {
  for (const key of QUESTION_FILTER_KEYS) {
    for (const value of filters[key] ?? []) query.append(key, value)
  }
}

/**
 * Lê os filtros da consulta, só os nomes do contrato (no plural), sem os
 * valores vazios nem os repetidos.
 *
 * @param query - A consulta.
 * @returns Os filtros como listas.
 */
export function readQuestionFilterQuery(query: URLSearchParams): QuestionFilterLists {
  const lists: QuestionFilterLists = {}
  for (const key of QUESTION_FILTER_KEYS) {
    const values = toFilterList(query.getAll(key))
    if (values.length > 0) lists[key] = values
  }
  return lists
}
