import { z } from 'zod'

// Schemas
import { flashcardSessionModeSchema } from './flashcards.schema'
import { openGroupsSearchField } from '#/shared/schemas/open-groups-search.schema'

/**
 * O que o endereço de Flashcards carrega: a sessão em andamento, do lote do
 * dia ou de um assunto (regras de Flashcards, §5.1). Sem sessão, a página
 * mostra o baralho, com as disciplinas abertas e o assunto que abre a
 * disciplina dele (§2.4). A sessão de assunto sem o assunto sai do endereço,
 * e a sessão do dia não leva assunto.
 */
export const flashcardsSearchSchema = z
  .object({
    study: flashcardSessionModeSchema.optional().catch(undefined),
    topicId: z.uuid().optional().catch(undefined),
    open: openGroupsSearchField,
  })
  .transform(({ study, topicId, open }) =>
    study === 'topic' && !topicId
      ? { study: undefined, topicId: undefined, open }
      : { study, topicId: study === 'today' ? undefined : topicId, open },
  )

export type FlashcardsSearch = z.infer<typeof flashcardsSearchSchema>
