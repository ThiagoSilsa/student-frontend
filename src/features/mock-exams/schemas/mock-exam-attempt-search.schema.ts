import { z } from 'zod'

/**
 * A busca da tentativa: a questão aberta na revisão (regras de Simulados,
 * §7.2). O roteador lê `?review=3` como número; valor ruim cai fora.
 */
export const mockExamAttemptSearchSchema = z.object({
  review: z.coerce.number().int().positive().optional().catch(undefined),
})
