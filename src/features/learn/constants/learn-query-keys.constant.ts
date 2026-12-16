// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta do Aprendizado, todas no recorte do curso: o índice,
 * o assunto e a busca mostram o material do curso (regras de Aprendizado,
 * §2.1); sem curso, a página não pede (§2.7). O revisado é global e chega
 * dentro delas.
 */
export const learnQueryKeys = {
  /** O começo de todas as chaves do Aprendizado num curso. */
  scope: (courseId: string) => [...studentQueryKeys.courseScope(courseId), 'learn'] as const,
  index: (courseId: string) => [...learnQueryKeys.scope(courseId), 'index'] as const,
  topic: (courseId: string, topicId: string) =>
    [...learnQueryKeys.scope(courseId), 'topic', topicId] as const,
  search: (courseId: string, query: string) =>
    [...learnQueryKeys.scope(courseId), 'search', query] as const,
}

/** O pedaço que toda chave do Aprendizado tem, em qualquer curso. */
export const LEARN_KEY_SEGMENT = 'learn'
