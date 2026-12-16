// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta de Flashcards. As duas são do recorte do curso: o
 * baralho é do curso (regras de Flashcards, §2.1); sem curso, a página não
 * pede (§2.6). A revisão é global, e o Início (outra chave do recorte) também
 * a lê.
 */
export const flashcardQueryKeys = {
  /** O começo de todas as chaves de Flashcards num curso. */
  scope: (courseId: string) => [...studentQueryKeys.courseScope(courseId), 'flashcards'] as const,
  deck: (courseId: string) => [...flashcardQueryKeys.scope(courseId), 'deck'] as const,
  session: (courseId: string, mode: string, topicId: string | null) =>
    [...flashcardQueryKeys.scope(courseId), 'session', mode, topicId] as const,
}
