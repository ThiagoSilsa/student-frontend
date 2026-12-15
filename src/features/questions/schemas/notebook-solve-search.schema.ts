import { z } from 'zod'

// Schemas
import { questionPagingSearchShape } from './question-paging-search.schema'

/**
 * O que o endereço da resolução de um caderno carrega: a página, o tamanho
 * dela e a posição de um link (regras de Questões, §3.8 e §4.8; regras de
 * Cadernos, §4.7). O caderno já é o recorte.
 */
export const notebookSolveSearchSchema = z.object(questionPagingSearchShape)
