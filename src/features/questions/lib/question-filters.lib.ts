// Constants
import { QUESTION_FILTER_KEYS, QUESTION_STATUSES } from '../constants/questions.constants'

// Types
import type {
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
} from '../types/questions.types'

/*
  Regras dos filtros de Questões que a tela aplica (regras de Questões, §3.9 e
  §3.10): cada filtro é uma lista de valores; os assuntos oferecidos são a
  união dos das disciplinas escolhidas, e os subassuntos, a dos assuntos
  escolhidos; tirar uma disciplina ou um assunto tira o que dependia dele; e
  o recorte dos filtros quando o curso muda (§3.5). A rota de mock usa as
  mesmas uniões em `GET /questions/filters`.
*/

/**
 * Os filtros em uso, na ordem do painel. O tamanho da lista é o número do
 * botão "Filtros", e os itens são as fichas: as duas contas saem daqui
 * (§3.12). Um filtro com vários valores conta uma vez.
 *
 * @param filters - Os filtros do endereço.
 * @returns Os nomes dos filtros com algum valor.
 */
export function listActiveQuestionFilters(filters: QuestionFilters): QuestionFilterKey[] {
  return QUESTION_FILTER_KEYS.filter((key) => (filters[key]?.length ?? 0) > 0)
}

/**
 * Os assuntos das disciplinas escolhidas, juntos; sem disciplina, todos (§3.10).
 *
 * @param options - As opções do curso.
 * @param disciplineIds - As disciplinas escolhidas.
 * @returns Os assuntos, na ordem das opções.
 */
export function topicsOf(
  options: Pick<QuestionFilterOptions, 'topics'>,
  disciplineIds: readonly string[] | undefined,
): QuestionFilterOptions['topics'] {
  if (!disciplineIds?.length) return options.topics
  const chosen = new Set(disciplineIds)
  return options.topics.filter((topic) => chosen.has(topic.disciplineId))
}

/**
 * Os subassuntos dos assuntos escolhidos, juntos; sem assunto, nenhum (§3.10).
 *
 * @param options - As opções do curso.
 * @param topicIds - Os assuntos escolhidos.
 * @returns Os subassuntos, na ordem das opções.
 */
export function subtopicsOf(
  options: Pick<QuestionFilterOptions, 'subtopics'>,
  topicIds: readonly string[] | undefined,
): QuestionFilterOptions['subtopics'] {
  if (!topicIds?.length) return []
  const chosen = new Set(topicIds)
  return options.subtopics.filter((subtopic) => chosen.has(subtopic.topicId))
}

/** Só os filtros com valor: a lista vazia sai. */
function compactFilters(filters: QuestionFilters): QuestionFilters {
  const next: QuestionFilters = {}
  for (const key of listActiveQuestionFilters(filters)) Object.assign(next, { [key]: filters[key] })
  return next
}

/**
 * Tira os assuntos e subassuntos que deixaram de ser oferecidos (§3.10): o
 * assunto que não é das disciplinas escolhidas e o subassunto cujo assunto não
 * está escolhido. Sem as opções do curso, não há como saber, e nada sai.
 */
function pruneDependents(
  filters: QuestionFilters,
  options: QuestionFilterOptions | undefined,
): QuestionFilters {
  if (!options) return filters
  const offeredTopics = new Set(topicsOf(options, filters.disciplineIds).map((topic) => topic.id))
  const topicIds = filters.topicIds?.filter((id) => offeredTopics.has(id))
  const offeredSubtopics = new Set(subtopicsOf(options, topicIds).map((subtopic) => subtopic.id))
  const subtopicIds = filters.subtopicIds?.filter((id) => offeredSubtopics.has(id))
  return { ...filters, topicIds, subtopicIds }
}

/**
 * Troca os valores de um filtro e tira os que deixaram de fazer sentido
 * (§3.10): tirar uma disciplina tira os assuntos dela e os subassuntos
 * desses assuntos; tirar um assunto tira os subassuntos dele. Acrescentar
 * não tira nada, menos a primeira disciplina: ela tira os assuntos escolhidos
 * de outras disciplinas. Tirar a última disciplina não tira nada (todos os
 * assuntos voltam a ser oferecidos).
 *
 * @param filters - Os filtros em vigor.
 * @param key - O filtro que mudou.
 * @param values - Os valores novos; a lista vazia é "Todos".
 * @param options - As opções do curso, para saber de quem é cada assunto.
 * @returns Os filtros novos, só com os que têm valor.
 */
export function changeQuestionFilter(
  filters: QuestionFilters,
  key: QuestionFilterKey,
  values: readonly string[],
  options: QuestionFilterOptions | undefined,
): QuestionFilters {
  const next = { ...filters, [key]: [...new Set(values)] }
  const dependsOnChange = key === 'disciplineIds' || key === 'topicIds'
  return compactFilters(dependsOnChange ? pruneDependents(next, options) : next)
}

/** O que cada filtro aceita no curso: os valores das opções dele. */
function allowedValues(options: QuestionFilterOptions): Record<QuestionFilterKey, Set<string>> {
  const ids = (list: { id: string }[]) => new Set(list.map((item) => item.id))
  return {
    disciplineIds: ids(options.disciplines),
    topicIds: ids(options.topics),
    subtopicIds: ids(options.subtopics),
    origins: ids(options.origins),
    boards: ids(options.boards),
    years: ids(options.years),
    difficulties: ids(options.difficulties),
    formats: ids(options.formats),
    statuses: new Set<string>(QUESTION_STATUSES),
  }
}

/**
 * Tira os valores que o curso não tem (§3.5): uma disciplina que ele não
 * cobra, um assunto fora dele. Sai só o valor que falta; o filtro que fica
 * sem valor sai, e o subassunto cujo assunto saiu também (§3.10). A situação
 * vale em qualquer curso.
 *
 * @param filters - Os filtros em vigor.
 * @param options - As opções do curso.
 * @returns Os filtros que o curso tem; o mesmo objeto quando nada sai.
 */
export function keepFiltersOfCourse(
  filters: QuestionFilters,
  options: QuestionFilterOptions,
): QuestionFilters {
  const allowed = allowedValues(options)
  const kept: QuestionFilters = {}
  for (const key of listActiveQuestionFilters(filters)) {
    const values = (filters[key] ?? []).filter((value) => allowed[key].has(value))
    Object.assign(kept, { [key]: values })
  }
  const next = compactFilters(pruneDependents(kept, options))
  return sameFilters(next, filters) ? filters : next
}

/**
 * Se os dois filtros dizem o mesmo, valor a valor e na mesma ordem.
 *
 * @param a - Um filtro.
 * @param b - O outro.
 * @returns Se são iguais.
 */
export function sameFilters(a: QuestionFilters, b: QuestionFilters): boolean {
  return QUESTION_FILTER_KEYS.every((key) => {
    const left = a[key] ?? []
    const right = b[key] ?? []
    return left.length === right.length && left.every((value, index) => value === right[index])
  })
}
