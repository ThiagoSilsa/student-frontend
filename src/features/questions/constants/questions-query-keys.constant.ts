// Constants
import { NO_COURSE_SCOPE, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'
import { QUESTION_QUERY_ROOT } from './questions.constants'

// Types
import type { QuestionFilters, QuestionListScope, QuestionScope } from '../types/questions.types'

/**
 * As chaves de consulta de Questões. A lista e as opções dos filtros são do
 * curso, ou do catálogo inteiro sem curso, e começam por `courseScope`; estatística, histórico e comentários são
 * da questão, globais (ADR 0002, adendo de Questões).
 */
export const questionQueryKeys = {
  /**
   * Todas as listas de um recorte, para atualizar a denúncia na questão: as do
   * curso, recortadas por ele (nos dois escopos, §3.16), ou as do caderno,
   * globais (ADR 0004).
   */
  lists: (scope: QuestionListScope) =>
    scope.kind === 'course'
      ? ([...studentQueryKeys.courseScope(scope.courseId), 'questions', 'list'] as const)
      : ([...studentQueryKeys.notebook(scope.notebookId), 'questions'] as const),
  /**
   * Uma página da lista (regras de Questões, §3.8). A do caderno leva o curso
   * ativo, que dá os nomes da trilha (§4.17): trocar de curso busca de novo.
   */
  list: (scope: QuestionListScope, statusAt: string, offset: number, limit: number) =>
    scope.kind === 'course'
      ? ([
          ...questionQueryKeys.lists(scope),
          scope.questionScope,
          scope.filters,
          statusAt,
          offset,
          limit,
        ] as const)
      : ([
          ...questionQueryKeys.lists(scope),
          scope.courseId ?? NO_COURSE_SCOPE,
          scope.questionId,
          statusAt,
          offset,
          limit,
        ] as const),
  /**
   * As opções dos filtros do curso, ou do catálogo inteiro em "Todas as
   * questões" (§3.16), contadas com os filtros em uso (regras de Questões, §3.14).
   */
  filterOptions: (
    courseId: string | null,
    scope: QuestionScope,
    filters: QuestionFilters,
    statusAt: string,
  ) =>
    [
      ...studentQueryKeys.courseScope(courseId),
      'questions',
      'filters',
      scope,
      filters,
      statusAt,
    ] as const,
  /** A estatística da questão. */
  statistics: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'statistics'] as const,
  /** O histórico do aluno na questão. */
  history: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'history'] as const,
  /** Os comentários da questão. */
  comments: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'comments'] as const,
  /** Os cadernos do aluno que têm a questão (regras de Cadernos, §3.4). */
  notebooksOf: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'notebooks'] as const,
}
