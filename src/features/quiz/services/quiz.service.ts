// Controller
import baseController from '#/shared/controller/base.controller'

// Lib
import { courseScopedPath } from '#/shared/lib/course-scoped-path.lib'

// Schemas
import { quizCorrectionSchema, quizDetailSchema, quizListSchema } from '../schemas/quiz.schema'

// Types
import type { QuizAnswerPayload, QuizCorrection, QuizDetail, QuizList } from '../types/quiz.types'

/** O caminho de um quiz, com o id escapado. */
const quizPath = (quizId: string) => `/quizzes/${encodeURIComponent(quizId)}`

/** Quiz: a lista do curso, o quiz e a resposta a um item (regras de Quiz). Não conhece React. */
class QuizService {
  /**
   * Os quizzes do curso, ou todos sem curso, por disciplina (§2 e §2.6).
   *
   * @param courseId - O curso ativo, ou `null` sem curso.
   * @returns A lista.
   */
  async list(courseId: string | null): Promise<QuizList> {
    return quizListSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/quizzes', courseId),
        method: 'GET',
      }),
    )
  }

  /**
   * O quiz no curso ativo, ou em qualquer curso sem curso, sem as respostas
   * (§4 e §2.6; ADR 0005, decisão 4).
   *
   * @param quizId - O quiz.
   * @param courseId - O curso ativo, ou `null` sem curso.
   * @returns O quiz.
   */
  async get(quizId: string, courseId: string | null): Promise<QuizDetail> {
    return quizDetailSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath(quizPath(quizId), courseId),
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
