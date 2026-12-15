// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta de Flashcards. As duas são do recorte do curso: o
 * baralho é do curso, ou de todo o catálogo sem curso (`null`; regras de
 * Flashcards, §2.1 e §2.5). A revisão é global, e o Início (outra chave do
 * recorte) também a lê.
 */
export const flashcardQueryKeys = {
  /** O começo de todas as chaves de Flashcards num curso, ou sem curso. */
  scope: (courseId: string | null) =>
    [...studentQueryKeys.courseScope(courseId), 'flashcards'] as const,
  deck: (courseId: string | null) => [...flashcardQueryKeys.scope(courseId), 'deck'] as const,
  session: (courseId: string | null, mode: string, topicId: string | null) =>
    [...flashcardQueryKeys.scope(courseId), 'session', mode, topicId] as const,
}
