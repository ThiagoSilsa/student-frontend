// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import {
  flashcardDeckSchema,
  flashcardSessionSchema,
  reviewFlashcardResultSchema,
} from '../schemas/flashcards.schema'

// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type {
  FlashcardDeck,
  FlashcardSession,
  FlashcardSessionMode,
  ReviewFlashcardResult,
} from '../types/flashcards.types'

// Lib
import { courseScopedPath } from '#/shared/lib/course-scoped-path.lib'

/** Flashcards: o baralho, a sessão e a revisão (regras de Flashcards). Não conhece React. */
class FlashcardsService {
  /**
   * O baralho do curso, ou de todo o catálogo sem curso, com o lote do dia
   * (§2, §2.5 e §4).
   *
   * @param courseId - O curso ativo, ou `null` sem curso.
   * @returns O baralho.
   */
  async deck(courseId: string | null): Promise<FlashcardDeck> {
    return flashcardDeckSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/flashcards', courseId),
        method: 'GET',
      }),
    )
  }

  /**
   * A fila de uma sessão: o lote do dia ou um assunto (§5.1).
   *
   * @param courseId - O curso ativo, ou `null` sem curso.
   * @param mode - O lote do dia ou o assunto.
   * @param topicId - O assunto, no modo `topic`.
   * @returns A sessão.
   */
  async session(
    courseId: string | null,
    mode: FlashcardSessionMode,
    topicId?: string,
  ): Promise<FlashcardSession> {
    return flashcardSessionSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/flashcards/session', courseId, {
          mode,
          topicId: mode === 'topic' && topicId ? topicId : undefined,
        }),
        method: 'GET',
      }),
    )
  }

  /**
   * Grava um dos quatro botões (§3.1 e §5.6).
   *
   * @param flashcardId - O card.
   * @param grade - Errei, Difícil, Bom ou Fácil.
   * @returns O estado do card depois da revisão, com os próximos intervalos.
   */
  async review(flashcardId: string, grade: FlashcardGrade): Promise<ReviewFlashcardResult> {
    return reviewFlashcardResultSchema.parse(
      await baseController.makeRequest({
        endpoint: `/flashcards/${encodeURIComponent(flashcardId)}/reviews`,
        method: 'POST',
        body: { grade },
      }),
    )
  }
}

const flashcardsService = new FlashcardsService()

export default flashcardsService
