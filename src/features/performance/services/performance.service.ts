// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { performanceSchema, performanceSubjectsSchema } from '../schemas/performance.schema'

// Types
import type {
  Performance,
  PerformanceSubjects,
  SubjectPeriodRequest,
} from '../types/performance.types'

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

  /**
   * A aba por disciplina e assunto num período, com a turma do curso
   * (§4.6 a §4.10; ADR 0002, adendo do percentil).
   *
   * @param courseId - O curso ativo, a turma da posição (§4.9).
   * @param request - O atalho, ou o personalizado com os dois dias.
   * @returns A aba.
   */
  async subjects(courseId: string, request: SubjectPeriodRequest): Promise<PerformanceSubjects> {
    const params = new URLSearchParams({ courseId, period: request.period })
    if (request.period === 'custom') {
      params.set('from', request.from)
      params.set('to', request.to)
    }
    return performanceSubjectsSchema.parse(
      await baseController.makeRequest({
        endpoint: `/me/performance/subjects?${params.toString()}`,
        method: 'GET',
      }),
    )
  }
}

const performanceService = new PerformanceService()

export default performanceService
