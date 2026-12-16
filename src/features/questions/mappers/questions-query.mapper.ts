// Lib
import { appendQuestionFilterQuery } from '#/shared/lib/question-filter-lists.lib'

// Constants
import { DEFAULT_QUESTION_PAGE_SIZE, QUESTION_FILTER_KEYS } from '../constants/questions.constants'

// Types
import type {
  QuestionFilterOptionsRequest,
  QuestionFilters,
  QuestionListRequest,
  QuestionPaging,
  QuestionPagingSearch,
  QuestionScope,
  QuestionsSearch,
} from '../types/questions.types'

/**
 * A página para o endereço (regras de Questões, §3.8): a página 1 e o tamanho
 * padrão ficam de fora, e a posição de um link sai.
 *
 * @param paging - A página e o tamanho.
 * @returns Os campos do endereço.
 */
export function toPagingSearch(paging: QuestionPaging): QuestionPagingSearch {
  return {
    page: paging.page > 1 ? paging.page : undefined,
    pageSize: paging.pageSize === DEFAULT_QUESTION_PAGE_SIZE ? undefined : paging.pageSize,
    position: undefined,
  }
}

/**
 * Os filtros do endereço, sem a página, o tamanho e a posição (regras de Questões, §3.4 e §3.8).
 *
 * @param search - O endereço já lido.
 * @returns Só os filtros, com os vazios de fora.
 */
export function toQuestionFilters(search: QuestionsSearch): QuestionFilters {
  const filters: QuestionFilters = {}
  for (const key of QUESTION_FILTER_KEYS) {
    const values = search[key]
    if (values?.length) Object.assign(filters, { [key]: values })
  }
  return filters
}

/**
 * Os filtros do "Criar caderno" (regras de Questões, §3.7; regras de Cadernos,
 * §3.1): cada filtro em uso com a lista inteira de valores (§3.9).
 *
 * @param filters - Os filtros em uso.
 * @returns Os filtros como o envio de `POST /notebooks` os leva.
 */
export function toNotebookFilters(filters: QuestionFilters): Record<string, string[]> {
  const lists: Record<string, string[]> = {}
  for (const key of QUESTION_FILTER_KEYS) {
    const values = filters[key]
    if (values?.length) lists[key] = [...values]
  }
  return lists
}

/**
 * O curso e o escopo na consulta (regras de Questões, §2.3 e §3.16): sem
 * curso, nenhum dos dois; com curso, `scope=all` só em "Todas as questões"
 * ("Meu curso" é o padrão da API).
 *
 * @param query - A consulta, mudada no lugar.
 * @param courseId - O curso ativo, ou `null`.
 * @param scope - O escopo.
 */
function appendCourseScope(
  query: URLSearchParams,
  courseId: string | null,
  scope: QuestionScope,
): void {
  if (courseId === null) return
  query.set('courseId', courseId)
  if (scope === 'all') query.set('scope', scope)
}

/**
 * A consulta de `GET /questions`: o curso e os filtros na ordem do painel, com
 * o nome repetido para cada valor (§3.11), ou o caderno (§4.8), e depois o
 * instante da situação e a página (ADR 0002, adendos de Questões e de
 * 2026-12-15).
 *
 * @param request - Curso e filtros ou caderno, instante e página.
 * @returns A consulta, sem o `?`.
 */
export function toQuestionListQuery(request: QuestionListRequest): string {
  const { scope } = request
  const query = new URLSearchParams()
  if (scope.kind === 'notebook') {
    query.set('notebookId', scope.notebookId)
    // §4.17: o curso só dá os nomes da trilha.
    if (scope.courseId !== null) query.set('courseId', scope.courseId)
    // §4.15: só uma questão do caderno.
    if (scope.questionId) query.set('questionId', scope.questionId)
  } else {
    // §2.3: sem curso, a consulta não leva o curso.
    appendCourseScope(query, scope.courseId, scope.questionScope)
    appendQuestionFilterQuery(query, scope.filters)
  }
  query.set('statusAt', request.statusAt)
  query.set('limit', String(request.limit))
  query.set('offset', String(request.offset))
  return query.toString()
}

/**
 * A consulta de `GET /questions/filters` (regras de Questões, §3.14; ADR
 * 0002, adendo de 2026-12-16): o curso (sem curso, nenhum, §2.3), os filtros
 * em uso no formato de `GET /questions` e o instante da situação.
 *
 * @param request - Curso, filtros e instante.
 * @returns A consulta, sem o `?`.
 */
export function toFilterOptionsQuery(request: QuestionFilterOptionsRequest): string {
  const query = new URLSearchParams()
  appendCourseScope(query, request.courseId, request.scope)
  appendQuestionFilterQuery(query, request.filters)
  query.set('statusAt', request.statusAt)
  return query.toString()
}
