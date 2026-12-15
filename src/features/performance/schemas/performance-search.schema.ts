import { z } from 'zod'

// Schemas
import { openGroupsSearchField } from '#/shared/schemas/open-groups-search.schema'

// Constants
import {
  EVOLUTION_PERIODS,
  PERFORMANCE_TABS,
  SORT_DIRECTIONS,
  SUBJECT_PERIODS,
  SUBJECT_SORT_KEYS,
} from '../constants/performance.constants'

/** Um dia `AAAA-MM-DD`; o roteador pode ler o valor como outra coisa. */
const civilDateField = z.coerce
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .pipe(z.iso.date())
  .optional()
  .catch(undefined)

/**
 * A vista do Desempenho no endereço (regras de Desempenho, §9): cada campo
 * errado some sozinho, sem derrubar os outros.
 */
export const performanceSearchSchema = z.object({
  tab: z.enum(PERFORMANCE_TABS).optional().catch(undefined),
  /** O período da aba por disciplina e assunto (§4.6); o padrão fica fora. */
  period: z.enum(SUBJECT_PERIODS).optional().catch(undefined),
  /** O primeiro e o último dia do período personalizado (§4.6). */
  from: civilDateField,
  to: civilDateField,
  /** As disciplinas abertas na tabela (§4.8). */
  open: openGroupsSearchField,
  /** A coluna e a direção da ordenação da tabela (§4.11); fora do endereço, a ordem padrão. */
  sort: z.enum(SUBJECT_SORT_KEYS).optional().catch(undefined),
  dir: z.enum(SORT_DIRECTIONS).optional().catch(undefined),
  /** O link antigo, de antes da D41: vira a disciplina aberta (§9). */
  disciplineId: z.uuid().optional().catch(undefined),
  /** O agrupamento da evolução (§5.1). */
  groupBy: z.enum(EVOLUTION_PERIODS).optional().catch(undefined),
})

export type PerformanceSearch = z.infer<typeof performanceSearchSchema>
