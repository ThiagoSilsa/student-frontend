// Controller
import baseController from '#/shared/controller/base.controller'

// Lib
import { courseScopedPath } from '#/shared/lib/course-scoped-path.lib'

// Schemas
import { summaryViewSchema } from '#/shared/schemas/summary-content.schema'

// Types
import type { SummaryView } from '#/shared/types/summary-content.types'

/**
 * O resumo para ler fora do Aprendizado (regras de Questões, §5.4; regras de
 * Aprendizado, §3.6; ADR 0005, adendo do resumo em shared). Fica no shared
 * porque a correção de Questões e a de Simulados abrem a mesma janela, e
 * nenhuma feature importa outra. Não conhece React.
 */
class SummaryContentService {
  /**
   * Um resumo, sem revisado e sem "Treinar": a janela é só leitura.
   *
   * @param summaryId - O resumo que a correção da questão indicou.
   * @param courseId - O curso ativo, só para a disciplina do edital (regras de
   *   Questões, §4.17); `null`, a disciplina do sistema.
   * @returns O título, a disciplina, o assunto, os artigos e o corpo do resumo.
   */
  async get(summaryId: string, courseId: string | null = null): Promise<SummaryView> {
    return summaryViewSchema.parse(
      await baseController.makeRequest({
        endpoint: courseScopedPath(`/learn/summaries/${encodeURIComponent(summaryId)}`, courseId),
        method: 'GET',
      }),
    )
  }
}

const summaryContentService = new SummaryContentService()
export default summaryContentService
