import { z } from 'zod'

// Shared schemas
import { difficultySchema, questionOriginSchema } from '#/shared/schemas/study-catalog.schema'

// Schemas
import { questionPagingSearchShape } from './question-paging-search.schema'
import { questionStatusSchema } from './questions.schema'

/** Um valor de filtro que, se vier errado no endereço, só some. */
const optionalId = z.string().min(1).optional().catch(undefined)

/**
 * O subassunto sem o assunto sai do endereço (regras de Questões, §3.2): o
 * painel só o libera depois do assunto, e um link editado à mão recortaria
 * sem o seletor que o mostrasse.
 *
 * @param search - O endereço já lido.
 * @returns O endereço, sem `subtopicId` quando falta `topicId`.
 */
function dropSubtopicWithoutTopic<T extends { topicId?: string; subtopicId?: string }>(
  search: T,
): T {
  return search.subtopicId && !search.topicId ? { ...search, subtopicId: undefined } : search
}

/**
 * O que o endereço de Questões carrega: os filtros (regras de Questões, §3.4)
 * e a página, o tamanho dela e a posição de um link (§3.8). O `topicId` também
 * chega do Início (§4 das regras do Início).
 */
export const questionsSearchSchema = z
  .object({
    disciplineId: optionalId,
    topicId: optionalId,
    subtopicId: optionalId,
    origin: questionOriginSchema.optional().catch(undefined),
    board: optionalId,
    /** O roteador lê `?year=2026` como número; o filtro guarda o texto. */
    year: z.coerce
      .string()
      .regex(/^\d{4}$/)
      .optional()
      .catch(undefined),
    difficulty: difficultySchema.optional().catch(undefined),
    format: optionalId,
    status: questionStatusSchema.optional().catch(undefined),
    ...questionPagingSearchShape,
  })
  .transform(dropSubtopicWithoutTopic)
