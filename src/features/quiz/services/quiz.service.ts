// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { quizCorrectionSchema, quizDetailSchema, quizListSchema } from '../schemas/quiz.schema'

// Types
import type { QuizAnswerPayload, QuizCorrection, QuizDetail, QuizList } from '../types/quiz.types'

/** O caminho de um quiz, com o id escapado. */
const quizPath = (quizId: string) => `/quizzes/${encodeURIComponent(quizId)}`

/** Quiz: a lista do curso, o quiz e a resposta a um item (regras de Quiz). Não conhece React. */
class QuizService {
  /**
   * Os quizzes do curso, por disciplina (§2).
   *
   * @param courseId - O curso ativo.
   * @returns A lista.
   */
  async list(courseId: string): Promise<QuizList> {
    return quizListSchema.parse(
      await baseController.makeRequest({
        endpoint: `/quizzes?courseId=${encodeURIComponent(courseId)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * O quiz no curso ativo, sem as respostas (§4; ADR 0005, decisão 4).
   *
   * @param quizId - O quiz.
   * @param courseId - O curso ativo.
   * @returns O quiz.
   */
  async get(quizId: string, courseId: string): Promise<QuizDetail> {
    return quizDetailSchema.parse(
      await baseController.makeRequest({
        endpoint: `${quizPath(quizId)}?courseId=${encodeURIComponent(courseId)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * Responde um item: grava no histórico e devolve a correção (§5.2).
   *
   * @param quizId - O quiz.
   * @param payload - O item e a resposta.
   * @returns A correção.
   */
  async answer(quizId: string, payload: QuizAnswerPayload): Promise<QuizCorrection> {
    return quizCorrectionSchema.parse(
      await baseController.makeRequest({
        endpoint: `${quizPath(quizId)}/answers`,
        method: 'POST',
        body: payload,
      }),
    )
  }
}

const quizService = new QuizService()

export default quizService
