import type { z } from 'zod'

// Constants
import type { NOTEBOOK_TABS } from '../constants/notebooks.constants'

// Schemas
import type { notebooksSearchSchema } from '../schemas/notebooks-search.schema'

// Types
import type { NotebookView } from '#/shared/types/notebook.types'

/** Uma aba de Cadernos (regras de Cadernos, §6.1). */
export type NotebookTab = (typeof NOTEBOOK_TABS)[number]

/** O endereço de Cadernos, já lido. */
export type NotebooksSearch = z.output<typeof notebooksSearchSchema>

/** Os cadernos separados pelas abas. */
export type NotebooksByTab = Record<NotebookTab, NotebookView[]>
