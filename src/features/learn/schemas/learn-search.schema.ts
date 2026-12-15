import { z } from 'zod'

// Schemas
import { openGroupsSearchField } from '#/shared/schemas/open-groups-search.schema'

/**
 * O que o endereço do Aprendizado carrega (regras de Aprendizado, §2.3, §2.5,
 * §6.1 e §7.3): o assunto aberto, as disciplinas abertas na lista, o modo (só
 * o mapa vai no endereço), o resumo a abrir e a busca. Um valor errado só
 * some.
 */
export const learnSearchSchema = z.object({
  topicId: z.uuid().optional().catch(undefined),
  /** As disciplinas abertas (§2.5). */
  open: openGroupsSearchField,
  view: z.literal('map').optional().catch(undefined),
  summaryId: z.uuid().optional().catch(undefined),
  /** O roteador lê `?q=30` como número; a busca guarda o texto. */
  q: z.coerce.string().max(100).optional().catch(undefined),
})

export type LearnSearchParams = z.infer<typeof learnSearchSchema>
