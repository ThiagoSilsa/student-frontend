// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta do Aprendizado, todas no recorte do curso: o índice,
 * o assunto e a busca mostram o material do curso, ou de todo o catálogo sem
 * curso (`null`; regras de Aprendizado, §2.1 e §2.6). O revisado é global e
 * chega dentro delas.
 */
export const learnQueryKeys = {
  /** O começo de todas as chaves do Aprendizado num curso, ou sem curso. */
  scope: (courseId: string | null) => [...studentQueryKeys.courseScope(courseId), 'learn'] as const,
  index: (courseId: string | null) => [...learnQueryKeys.scope(courseId), 'index'] as const,
  topic: (courseId: string | null, topicId: string) =>
    [...learnQueryKeys.scope(courseId), 'topic', topicId] as const,
  search: (courseId: string | null, query: string) =>
    [...learnQueryKeys.scope(courseId), 'search', query] as const,
}

/** O pedaço que toda chave do Aprendizado tem, em qualquer curso. */
export const LEARN_KEY_SEGMENT = 'learn'
