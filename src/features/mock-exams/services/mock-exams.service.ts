// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import {
  attemptViewSchema,
  mockExamDetailSchema,
  mockExamListSchema,
  savedChoiceSchema,
} from '../schemas/mock-exams.schema'

// Types
import type {
  AttemptView,
  MockExamDetail,
  MockExamList,
  SavedChoice,
} from '../types/mock-exams.types'

/** O caminho de uma tentativa, com o id escapado. */
const attemptPath = (attemptId: string) => `/mock-exam-attempts/${encodeURIComponent(attemptId)}`

/** Simulados: a lista, as regras, a prova e a entrega (regras de Simulados). Não conhece React. */
class MockExamsService {
  /**
   * Os simulados do curso (§2).
   *
   * @param courseId - O curso ativo.
   * @returns A lista.
   */
  async list(courseId: string): Promise<MockExamList> {
    return mockExamListSchema.parse(
      await baseController.makeRequest({
        endpoint: `/mock-exams?courseId=${encodeURIComponent(courseId)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * O simulado, com as regras e as tentativas (§3 e §8).
   *
   * @param mockExamId - O simulado.
   * @returns O detalhe.
   */
  async get(mockExamId: string): Promise<MockExamDetail> {
    return mockExamDetailSchema.parse(
      await baseController.makeRequest({
        endpoint: `/mock-exams/${encodeURIComponent(mockExamId)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * Começa a prova, ou continua a que está em andamento (§3.2).
   *
   * @param mockExamId - O simulado.
   * @returns A tentativa.
   */
  async start(mockExamId: string): Promise<AttemptView> {
    return attemptViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `/mock-exams/${encodeURIComponent(mockExamId)}/attempts`,
        method: 'POST',
      }),
    )
  }

  /**
   * A tentativa: a prova ou o resultado (§4 e §7).
   *
   * @param attemptId - A tentativa.
   * @returns A tentativa.
   */
  async getAttempt(attemptId: string): Promise<AttemptView> {
    return attemptViewSchema.parse(
      await baseController.makeRequest({ endpoint: attemptPath(attemptId), method: 'GET' }),
    )
  }

  /**
   * Salva a marcação de uma questão; nulo desmarca (§4.2).
   *
   * @param attemptId - A tentativa.
   * @param choice - A questão e a marcação.
   * @returns A marcação salva.
   */
  async saveChoice(attemptId: string, choice: SavedChoice): Promise<SavedChoice> {
    return savedChoiceSchema.parse(
      await baseController.makeRequest({
        endpoint: `${attemptPath(attemptId)}/answers/${encodeURIComponent(choice.questionId)}`,
        method: 'PUT',
        body: { choiceIndex: choice.choiceIndex },
      }),
    )
  }

  /**
   * Entrega, com a marcação final de cada questão (§4.6).
   *
   * @param attemptId - A tentativa.
   * @param choices - A marcação final.
   * @returns A tentativa entregue, com a nota.
   */
  async submit(attemptId: string, choices: readonly SavedChoice[]): Promise<AttemptView> {
    return attemptViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${attemptPath(attemptId)}/submit`,
        method: 'POST',
        body: { choices },
      }),
    )
  }
}

const mockExamsService = new MockExamsService()
export default mockExamsService
