import { z } from 'zod'

// Constants
import { EVOLUTION_PERIODS, PERFORMANCE_TABS } from '../constants/performance.constants'

/**
 * A vista do Desempenho no endereço (regras de Desempenho, §9): cada campo
 * errado some sozinho, sem derrubar os outros.
 */
export const performanceSearchSchema = z.object({
  tab: z.enum(PERFORMANCE_TABS).optional().catch(undefined),
  disciplineId: z.string().min(1).optional().catch(undefined),
  period: z.enum(EVOLUTION_PERIODS).optional().catch(undefined),
})
