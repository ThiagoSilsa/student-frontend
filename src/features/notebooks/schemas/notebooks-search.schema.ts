import { z } from 'zod'

// Constants
import { NOTEBOOK_TABS } from '../constants/notebooks.constants'

/** A aba de Cadernos no endereço (regras de Cadernos, §6.1); a errada some. */
export const notebooksSearchSchema = z.object({
  tab: z.enum(NOTEBOOK_TABS).optional().catch(undefined),
})
