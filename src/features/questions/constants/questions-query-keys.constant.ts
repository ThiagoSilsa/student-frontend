// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'
import { QUESTION_QUERY_ROOT } from './questions.constants'

// Types
import type { QuestionFilters } from '../types/questions.types'

/**
 * As chaves de consulta de Questões. A lista e as opções dos filtros são do
 * curso e começam por `courseScope`; estatística, histórico e comentários são
 * da questão, globais (ADR 0002, adendo de Questões).
 */
export const questionQueryKeys = {
  /** Todas as listas de um curso, para atualizar a denúncia na questão. */
  lists: (courseId: string) =>
    [...studentQueryKeys.courseScope(courseId), 'questions', 'list'] as const,
  /** Um bloco da lista. */
  list: (courseId: string, filters: QuestionFilters, statusAt: string, offset: number) =>
    [...questionQueryKeys.lists(courseId), filters, statusAt, offset] as const,
  /** As opções dos filtros do curso. */
  filterOptions: (courseId: string) =>
    [...studentQueryKeys.courseScope(courseId), 'questions', 'filters'] as const,
  /** A estatística da questão. */
  statistics: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'statistics'] as const,
  /** O histórico do aluno na questão. */
  history: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'history'] as const,
  /** Os comentários da questão. */
  comments: (questionId: string) => [QUESTION_QUERY_ROOT, questionId, 'comments'] as const,
}
