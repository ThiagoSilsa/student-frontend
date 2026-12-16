// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta do Quiz. As duas são do recorte do curso: a lista
 * muda com o curso, e o quiz pode não estar no curso novo (regras de Quiz,
 * §2.3). Sem curso, a página não pede (§2.7). O histórico é global, mas chega
 * dentro delas.
 */
export const quizQueryKeys = {
  /** O começo de todas as chaves do Quiz num curso. */
  scope: (courseId: string) => [...studentQueryKeys.courseScope(courseId), 'quizzes'] as const,
  list: (courseId: string) => [...quizQueryKeys.scope(courseId), 'list'] as const,
  detail: (courseId: string, quizId: string) =>
    [...quizQueryKeys.scope(courseId), 'detail', quizId] as const,
}
