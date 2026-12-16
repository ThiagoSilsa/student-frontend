// Controller
import baseController from '#/shared/controller/base.controller'

// Lib
import { courseScopedPath } from '#/shared/lib/course-scoped-path.lib'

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
   * O Desempenho global, pronto (ADR 0002, adendo do Desempenho; regras de
   * Desempenho, §2.1).
   *
   * @param courseId - O curso ativo, só para os nomes das disciplinas do edital (§4.18).
   * @returns O Desempenho.
   */
  async get(courseId: string | null = null): Promise<Performance> {
    return performanceSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/me/performance', courseId),
        method: 'GET',
      }),
    )
  }

  /**
   * A aba por disciplina e assunto num período, com a turma do curso
   * (§4.6 a §4.10; ADR 0002, adendo do percentil). Sem curso, vem sem turma:
   * a coluna Turma fica com o traço (§4.15).
   *
   * @param courseId - O curso ativo, a turma da posição (§4.9), ou `null` sem curso.
   * @param request - O atalho, ou o personalizado com os dois dias.
   * @returns A aba.
   */
  async subjects(
    courseId: string | null,
    request: SubjectPeriodRequest,
  ): Promise<PerformanceSubjects> {
    const custom = request.period === 'custom'
    return performanceSubjectsSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/me/performance/subjects', courseId, {
          period: request.period,
          from: custom ? request.from : undefined,
          to: custom ? request.to : undefined,
        }),
        method: 'GET',
      }),
    )
  }
}

const performanceService = new PerformanceService()

export default performanceService
