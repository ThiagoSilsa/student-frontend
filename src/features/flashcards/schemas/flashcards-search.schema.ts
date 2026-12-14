import { z } from 'zod'

// Schemas
import { flashcardSessionModeSchema } from './flashcards.schema'

/**
 * O que o endereço de Flashcards carrega: a sessão em andamento, do lote do
 * dia ou de um assunto (regras de Flashcards, §5.1). Sem sessão, a página
 * mostra o baralho. A sessão de assunto sem o assunto sai do endereço.
 */
export const flashcardsSearchSchema = z
  .object({
    study: flashcardSessionModeSchema.optional().catch(undefined),
    topicId: z.uuid().optional().catch(undefined),
  })
  .transform((search) =>
    search.study === 'topic' && !search.topicId
      ? { study: undefined, topicId: undefined }
      : { study: search.study, topicId: search.study === 'topic' ? search.topicId : undefined },
  )

export type FlashcardsSearch = z.infer<typeof flashcardsSearchSchema>
