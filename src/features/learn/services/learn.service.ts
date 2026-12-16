// Controller
import baseController from '#/shared/controller/base.controller'

// Lib
import { courseScopedPath } from '#/shared/lib/course-scoped-path.lib'

// Schemas
import {
  learnIndexSchema,
  learnSearchResultSchema,
  learnTopicViewSchema,
  summaryReviewResultSchema,
} from '../schemas/learn.schema'

// Types
import type {
  LearnIndex,
  LearnSearchResult,
  LearnTopicView,
  SummaryReviewResult,
} from '../types/learn.types'

/** Aprendizado: índice, assunto, busca e revisado (regras de Aprendizado). Não conhece React. */
class LearnService {
  /**
   * O índice do curso (§2). Sem curso, a página não pede: o Aprendizado é
   * de um curso (§2.7).
   *
   * @param courseId - O curso ativo.
   * @returns As disciplinas e os assuntos.
   */
  async index(courseId: string): Promise<LearnIndex> {
    return learnIndexSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/learn', courseId),
        method: 'GET',
      }),
    )
  }

  /**
   * O assunto, com os resumos e o mapa (§2.3, §3 e §6).
   *
   * @param courseId - O curso ativo.
   * @param topicId - O assunto.
   * @returns O assunto.
   */
  async topic(courseId: string, topicId: string): Promise<LearnTopicView> {
    return learnTopicViewSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath(`/learn/topics/${encodeURIComponent(topicId)}`, courseId),
        method: 'GET',
      }),
    )
  }

  /**
   * A busca nos resumos do curso (§7).
   *
   * @param courseId - O curso ativo.
   * @param query - O termo, com 2 letras ou mais.
   * @returns Os pontos encontrados.
   */
  async search(courseId: string, query: string): Promise<LearnSearchResult> {
    return learnSearchResultSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath('/learn/search', courseId, { q: query }),
        method: 'GET',
      }),
    )
  }

  /**
   * Marca ou desmarca o resumo como revisado (§5).
   *
   * @param summaryId - O resumo.
   * @param reviewed - Marcar ou desmarcar.
   * @returns O registro gravado.
   */
  async setReviewed(summaryId: string, reviewed: boolean): Promise<SummaryReviewResult> {
    return summaryReviewResultSchema.parse(
      await baseController.makeRequest({
        endpoint: `/learn/summaries/${encodeURIComponent(summaryId)}/review`,
        method: 'PUT',
        body: { reviewed },
      }),
    )
  }
}

const learnService = new LearnService()

export default learnService
