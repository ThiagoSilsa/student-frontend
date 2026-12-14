import { z } from 'zod'

/**
 * O que o endereço do Aprendizado carrega (regras de Aprendizado, §2.3, §6.1
 * e §7.3): o assunto aberto, o modo (só o mapa vai no endereço), o resumo a
 * abrir e a busca. Um valor errado só some.
 */
export const learnSearchSchema = z.object({
  topicId: z.uuid().optional().catch(undefined),
  view: z.literal('map').optional().catch(undefined),
  summaryId: z.uuid().optional().catch(undefined),
  /** O roteador lê `?q=30` como número; a busca guarda o texto. */
  q: z.coerce.string().max(100).optional().catch(undefined),
})

export type LearnSearchParams = z.infer<typeof learnSearchSchema>
