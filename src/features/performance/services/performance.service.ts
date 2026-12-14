// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { performanceSchema } from '../schemas/performance.schema'

// Types
import type { Performance } from '../types/performance.types'

/** O Desempenho do aluno (regras de Desempenho). Não conhece React. */
class PerformanceService {
  /**
   * O Desempenho global, pronto (ADR 0002, adendo do Desempenho).
   *
   * @returns O Desempenho.
   */
  async get(): Promise<Performance> {
    return performanceSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/performance', method: 'GET' }),
    )
  }
}

const performanceService = new PerformanceService()

export default performanceService
