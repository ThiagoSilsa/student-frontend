import { z } from 'zod'

/** A semana do Ranking no endereço (regras de Ranking, §6): a errada some. */
export const rankingSearchSchema = z.object({
  week: z.iso.date().optional().catch(undefined),
})
