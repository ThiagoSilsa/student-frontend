// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { homeSummarySchema } from '../schemas/home.schema'

// Types
import type { HomeSummary } from '../types/home.types'

/** O Início do aluno (regras do Início). Não conhece React. */
class HomeService {
  /**
   * O Início do curso ativo, ou o do aluno sem curso (§2.6).
   *
   * @param courseId - O curso ativo, ou `null` sem curso.
   * @returns Os números do Início.
   */
  async getSummary(courseId: string | null): Promise<HomeSummary> {
    const query = courseId === null ? '' : `?courseId=${encodeURIComponent(courseId)}`
    return homeSummarySchema.parse(
      await baseController.makeRequest({
        endpoint: `/me/home${query}`,
        method: 'GET',
      }),
    )
  }
}

const homeService = new HomeService()
export default homeService
