import { z } from 'zod'

/** Até quantas disciplinas abertas o endereço guarda (mais que qualquer curso tem). */
const MAX_OPEN_DISCIPLINES = 50

/**
 * As disciplinas abertas (§2.5): cada id que não é um uuid sai sozinho, sem
 * derrubar os outros; o que não é lista some inteiro.
 */
const openDisciplinesField = z
  .array(z.unknown())
  .max(MAX_OPEN_DISCIPLINES)
  .transform((values) => [
    ...new Set(values.filter((value): value is string => z.uuid().safeParse(value).success)),
  ])
  .optional()
  .catch(undefined)

/**
 * O que o endereço do Aprendizado carrega (regras de Aprendizado, §2.3, §2.5,
 * §6.1 e §7.3): o assunto aberto, as disciplinas abertas na lista, o modo (só
 * o mapa vai no endereço), o resumo a abrir e a busca. Um valor errado só
 * some.
 */
export const learnSearchSchema = z.object({
  topicId: z.uuid().optional().catch(undefined),
  open: openDisciplinesField,
  view: z.literal('map').optional().catch(undefined),
  summaryId: z.uuid().optional().catch(undefined),
  /** O roteador lê `?q=30` como número; a busca guarda o texto. */
  q: z.coerce.string().max(100).optional().catch(undefined),
})

export type LearnSearchParams = z.infer<typeof learnSearchSchema>
