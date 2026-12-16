import { z } from 'zod'

// Schemas
import { questionPagingSearchShape } from './question-paging-search.schema'

/**
 * O que o endereço da resolução de um caderno carrega: a página, o tamanho
 * dela, a posição de um link (regras de Questões, §3.8 e §4.8; regras de
 * Cadernos, §4.7) e a questão sozinha, vinda do caderno de erros (Questões,
 * §4.15). O caderno já é o recorte.
 */
export const notebookSolveSearchSchema = z.object({
  ...questionPagingSearchShape,
  questionId: z.uuid().optional().catch(undefined),
})
