// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { rankingSchema } from '../schemas/ranking.schema'

// Types
import type { Ranking } from '../types/ranking.types'

/** O ranking semanal do curso (regras de Ranking). Não conhece React. */
class RankingService {
  /**
   * O ranking de uma semana no curso (§2 a §5).
   *
   * @param courseId - O curso ativo.
   * @param week - A segunda-feira da semana; sem ela, a em andamento.
   * @returns O ranking.
   */
  async get(courseId: string, week?: string): Promise<Ranking> {
    const params = new URLSearchParams({ courseId })
    if (week) params.set('week', week)
    return rankingSchema.parse(
      await baseController.makeRequest({
        endpoint: `/ranking?${params.toString()}`,
        method: 'GET',
      }),
    )
  }
}

const rankingService = new RankingService()

export default rankingService
