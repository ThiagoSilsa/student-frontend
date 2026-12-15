import { z } from 'zod'

/** Até quantos grupos abertos o endereço guarda (mais que qualquer curso tem). */
const MAX_OPEN_GROUPS = 50

/**
 * Os grupos abertos de uma lista, no endereço (as disciplinas do Aprendizado e
 * do baralho de Flashcards): cada id que não é um uuid sai sozinho, sem
 * derrubar os outros; o que não é lista some inteiro.
 */
export const openGroupsSearchField = z
  .array(z.unknown())
  .max(MAX_OPEN_GROUPS)
  .transform((values) => [
    ...new Set(values.filter((value): value is string => z.uuid().safeParse(value).success)),
  ])
  .optional()
  .catch(undefined)
