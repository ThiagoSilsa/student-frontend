// Constants
import { QUESTION_FILTER_KEYS, QUESTION_STATUSES } from '../constants/questions.constants'

// Types
import type {
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
} from '../types/questions.types'

/*
  Regras dos filtros de Questões que a tela aplica (regras de Questões, §3):
  a lista dos que estão em uso, as dependências entre disciplina, assunto e
  subassunto, e o recorte dos filtros quando o curso muda.
*/

/**
 * Os filtros em uso, na ordem do painel. O tamanho da lista é o número do
 * botão "Filtros", e os itens são as fichas: as duas contas saem daqui.
 *
 * @param filters - Os filtros do endereço.
 * @returns Os nomes dos filtros com valor.
 */
export function listActiveQuestionFilters(filters: QuestionFilters): QuestionFilterKey[] {
  return QUESTION_FILTER_KEYS.filter((key) => filters[key] !== undefined)
}

/**
 * Os assuntos da disciplina escolhida, ou todos (§3.1).
 *
 * @param options - As opções do curso.
 * @param disciplineId - A disciplina escolhida.
 * @returns Os assuntos.
 */
export function topicsOf(
  options: QuestionFilterOptions,
  disciplineId: string | undefined,
): QuestionFilterOptions['topics'] {
  return disciplineId
    ? options.topics.filter((topic) => topic.disciplineId === disciplineId)
    : options.topics
}

/**
 * Os subassuntos do assunto escolhido; sem assunto, nenhum (§3.2).
 *
 * @param options - As opções do curso.
 * @param topicId - O assunto escolhido.
 * @returns Os subassuntos.
 */
export function subtopicsOf(
  options: QuestionFilterOptions,
  topicId: string | undefined,
): QuestionFilterOptions['subtopics'] {
  return topicId ? options.subtopics.filter((subtopic) => subtopic.topicId === topicId) : []
}

/**
 * Troca um filtro e tira os que deixaram de fazer sentido (§3.2): outra
 * disciplina tira o assunto e o subassunto que não são dela; outro assunto
 * tira o subassunto.
 *
 * @param filters - Os filtros em vigor.
 * @param key - O filtro que mudou.
 * @param value - O valor novo, ou `undefined` para "Todos".
 * @param options - As opções do curso, para saber de quem é cada assunto.
 * @returns Os filtros novos.
 */
export function changeQuestionFilter(
  filters: QuestionFilters,
  key: QuestionFilterKey,
  value: string | undefined,
  options: QuestionFilterOptions | undefined,
): QuestionFilters {
  const next = { ...filters, [key]: value }

  if (key === 'disciplineId' && value && next.topicId) {
    const topic = options?.topics.find((item) => item.id === next.topicId)
    if (topic?.disciplineId !== value) {
      next.topicId = undefined
      next.subtopicId = undefined
    }
  }
  if (key === 'topicId' && next.subtopicId) {
    const subtopic = options?.subtopics.find((item) => item.id === next.subtopicId)
    if (!value || subtopic?.topicId !== value) next.subtopicId = undefined
  }

  return Object.fromEntries(Object.entries(next).filter(([, item]) => item !== undefined))
}

/** O que cada filtro aceita no curso: os valores das opções dele. */
function allowedValues(options: QuestionFilterOptions): Record<QuestionFilterKey, Set<string>> {
  const ids = (list: { id: string }[]) => new Set(list.map((item) => item.id))
  return {
    disciplineId: ids(options.disciplines),
    topicId: ids(options.topics),
    subtopicId: ids(options.subtopics),
    origin: ids(options.origins),
    board: ids(options.boards),
    year: ids(options.years),
    difficulty: ids(options.difficulties),
    format: ids(options.formats),
    status: new Set<string>(QUESTION_STATUSES),
  }
}

/**
 * Tira os filtros cujo valor o curso não tem (§3.5): uma disciplina que ele
 * não cobra, um assunto fora dele. A situação vale em qualquer curso.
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
  const kept = listActiveQuestionFilters(filters).filter((key) =>
    allowed[key].has(String(filters[key])),
  )
  if (kept.length === listActiveQuestionFilters(filters).length) return filters
  const next = Object.fromEntries(kept.map((key) => [key, filters[key]])) as QuestionFilters
  // O subassunto sem o assunto também sai (§3.2).
  if (next.subtopicId && !next.topicId) delete next.subtopicId
  return next
}
