// Constants
import { QUESTION_FILTER_KEYS, QUESTION_STATUSES } from '../constants/questions.constants'

// Types
import type {
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
} from '../types/questions.types'

/*
  Regras dos filtros de Questões que a tela aplica (regras de Questões, §3.9,
  §3.10 e §3.13): cada filtro é uma lista de valores; os assuntos oferecidos
  são a união dos das disciplinas escolhidas, e os subassuntos, a dos
  assuntos escolhidos; tirar uma disciplina ou um assunto tira o que
  dependia dele; escolher uma disciplina acrescenta a dos assuntos já
  escolhidos, em vez de tirá-los (D47); e o recorte dos filtros quando o
  curso muda (§3.5). `GET /questions/filters` devolve sempre as opções do
  curso inteiro, e o recorte fica aqui.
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
 * Acrescenta às disciplinas escolhidas as dos assuntos escolhidos que não
 * estão nelas (§3.13; D47), para os assuntos oferecidos continuarem
 * incluindo os escolhidos. Sem disciplina escolhida, nada muda: todos os
 * assuntos são oferecidos (§3.10).
 */
function withTopicDisciplines(
  filters: QuestionFilters,
  options: QuestionFilterOptions,
): QuestionFilters {
  if (!filters.disciplineIds?.length || !filters.topicIds?.length) return filters
  const disciplineOf = new Map(options.topics.map((topic) => [topic.id, topic.disciplineId]))
  const disciplineIds = [...filters.disciplineIds]
  for (const topicId of filters.topicIds) {
    const disciplineId = disciplineOf.get(topicId)
    if (disciplineId && !disciplineIds.includes(disciplineId)) disciplineIds.push(disciplineId)
  }
  return disciplineIds.length === filters.disciplineIds.length
    ? filters
    : { ...filters, disciplineIds }
}

/** Tira os subassuntos cujo assunto não está escolhido (§3.10). */
function withoutOrphanSubtopics(
  filters: QuestionFilters,
  options: QuestionFilterOptions,
): QuestionFilters {
  if (!filters.subtopicIds?.length) return filters
  const offered = new Set(subtopicsOf(options, filters.topicIds).map((subtopic) => subtopic.id))
  return { ...filters, subtopicIds: filters.subtopicIds.filter((id) => offered.has(id)) }
}

/**
 * Troca os valores de um filtro e acerta o que depende dele (§3.10 e §3.13):
 * tirar uma disciplina tira os assuntos dela e os subassuntos desses
 * assuntos, menos quando é a última (sem disciplina, todos os assuntos voltam
 * a ser oferecidos); tirar um assunto tira os subassuntos dele. Escolher uma
 * disciplina não tira nada: as disciplinas dos assuntos escolhidos entram
 * também (D47). Sem as opções do curso, não há como saber de quem é cada
 * assunto, e só o filtro muda.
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
  let next: QuestionFilters = { ...filters, [key]: [...new Set(values)] }
  if (!options || (key !== 'disciplineIds' && key !== 'topicIds')) return compactFilters(next)

  if (key === 'disciplineIds' && next.disciplineIds?.length) {
    // Tirar uma disciplina (que não é a última) tira os assuntos dela.
    const kept = new Set(next.disciplineIds)
    const removed = new Set((filters.disciplineIds ?? []).filter((id) => !kept.has(id)))
    const disciplineOf = new Map(options.topics.map((topic) => [topic.id, topic.disciplineId]))
    next = {
      ...next,
      topicIds: next.topicIds?.filter((id) => !removed.has(disciplineOf.get(id) ?? '')),
    }
  }
  return compactFilters(withoutOrphanSubtopics(withTopicDisciplines(next, options), options))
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
 * vale em qualquer curso. Com disciplina escolhida, o assunto de outra
 * disciplina (um endereço escrito assim) traz a disciplina dele (§3.13).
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
  const next = compactFilters(withoutOrphanSubtopics(withTopicDisciplines(kept, options), options))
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
