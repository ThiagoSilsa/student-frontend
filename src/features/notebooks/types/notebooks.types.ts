import type { z } from 'zod'

// Constants
import type { NOTEBOOK_TABS } from '../constants/notebooks.constants'

// Schemas
import type {
  notebookErrorItemSchema,
  notebookErrorsSchema,
} from '../schemas/notebook-errors.schema'
import type { notebooksSearchSchema } from '../schemas/notebooks-search.schema'

// Types
import type { NotebookView } from '#/shared/types/notebook.types'

/** Uma aba de Cadernos (regras de Cadernos, §6.1). */
export type NotebookTab = (typeof NOTEBOOK_TABS)[number]

/** O endereço de Cadernos, já lido. */
export type NotebooksSearch = z.output<typeof notebooksSearchSchema>

/** Os cadernos separados pelas abas. */
export type NotebooksByTab = Record<NotebookTab, NotebookView[]>

/** Uma questão do caderno de erros, com os erros do aluno (regras de Cadernos, §5.7). */
export type NotebookErrorItem = z.infer<typeof notebookErrorItemSchema>

/** As questões mais erradas de um caderno de erros (§5.7). */
export type NotebookErrors = z.infer<typeof notebookErrorsSchema>
