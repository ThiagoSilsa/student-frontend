// Constants
import { DEFAULT_QUESTION_PAGE_SIZE, QUESTION_FILTER_KEYS } from '../constants/questions.constants'

// Types
import type {
  QuestionFilters,
  QuestionListRequest,
  QuestionPaging,
  QuestionPagingSearch,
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
    const value = search[key]
    if (value !== undefined) Object.assign(filters, { [key]: value })
  }
  return filters
}

/**
 * A consulta de `GET /questions`: o curso e os filtros na ordem do painel, ou
 * o caderno (§4.8), e depois o instante da situação e a página (ADR 0002,
 * adendo de Questões).
 *
 * @param request - Curso e filtros ou caderno, instante e página.
 * @returns A consulta, sem o `?`.
 */
export function toQuestionListQuery(request: QuestionListRequest): string {
  const { scope } = request
  const query = new URLSearchParams()
  if (scope.kind === 'notebook') {
    query.set('notebookId', scope.notebookId)
  } else {
    query.set('courseId', scope.courseId)
    for (const key of QUESTION_FILTER_KEYS) {
      const value = scope.filters[key]
      if (value !== undefined) query.set(key, String(value))
    }
  }
  query.set('statusAt', request.statusAt)
  query.set('limit', String(request.limit))
  query.set('offset', String(request.offset))
  return query.toString()
}
