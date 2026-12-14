// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { homeSummarySchema } from '../schemas/home.schema'

// Types
import type { HomeSummary } from '../types/home.types'

/** O Início do aluno (regras do Início). Não conhece React. */
class HomeService {
  /**
   * O Início do curso ativo.
   *
   * @param courseId - O curso ativo.
   * @returns Os números do Início.
   */
  async getSummary(courseId: string): Promise<HomeSummary> {
    return homeSummarySchema.parse(
      await baseController.makeRequest({
        endpoint: `/me/home?courseId=${encodeURIComponent(courseId)}`,
        method: 'GET',
      }),
    )
  }
}

const homeService = new HomeService()
export default homeService
