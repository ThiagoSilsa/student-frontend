import { z } from 'zod'

/**
 * O que o endereço da resolução de um caderno carrega: só a posição (regras
 * de Questões, §4.8). O caderno já é o recorte.
 */
export const notebookSolveSearchSchema = z.object({
  /** A questão aberta, a partir de 1 (§4.1). */
  position: z.coerce.number().int().min(1).optional().catch(undefined),
})
