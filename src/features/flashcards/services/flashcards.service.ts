// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import {
  flashcardDeckSchema,
  flashcardSessionSchema,
  reviewFlashcardResultSchema,
} from '../schemas/flashcards.schema'

// Types
import type {
  FlashcardDeck,
  FlashcardSession,
  FlashcardSessionMode,
  ReviewFlashcardResult,
} from '../types/flashcards.types'

/** Flashcards: o baralho, a sessão e a revisão (regras de Flashcards). Não conhece React. */
class FlashcardsService {
  /**
   * O baralho do curso, com o lote do dia (§2 e §4).
   *
   * @param courseId - O curso ativo.
   * @returns O baralho.
   */
  async deck(courseId: string): Promise<FlashcardDeck> {
    return flashcardDeckSchema.parse(
      await baseController.makeRequest({
        endpoint: `/flashcards?courseId=${encodeURIComponent(courseId)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * A fila de uma sessão: o lote do dia ou um assunto (§5.1).
   *
   * @param courseId - O curso ativo.
   * @param mode - O lote do dia ou o assunto.
   * @param topicId - O assunto, no modo `topic`.
   * @returns A sessão.
   */
  async session(
    courseId: string,
    mode: FlashcardSessionMode,
    topicId?: string,
  ): Promise<FlashcardSession> {
    const params = new URLSearchParams({ courseId, mode })
    if (mode === 'topic' && topicId) params.set('topicId', topicId)
    return flashcardSessionSchema.parse(
      await baseController.makeRequest({
        endpoint: `/flashcards/session?${params.toString()}`,
        method: 'GET',
      }),
    )
  }

  /**
   * Grava "sabia" ou "não sabia" (§3.1 e §5.3).
   *
   * @param flashcardId - O card.
   * @param knew - Se o aluno sabia.
   * @returns O estado do card depois da revisão.
   */
  async review(flashcardId: string, knew: boolean): Promise<ReviewFlashcardResult> {
    return reviewFlashcardResultSchema.parse(
      await baseController.makeRequest({
        endpoint: `/flashcards/${encodeURIComponent(flashcardId)}/reviews`,
        method: 'POST',
        body: { knew },
      }),
    )
  }
}

const flashcardsService = new FlashcardsService()

export default flashcardsService
