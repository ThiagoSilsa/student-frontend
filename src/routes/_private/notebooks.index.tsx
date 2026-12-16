import { createFileRoute } from '@tanstack/react-router'

// Pages
import { NotebooksPage } from '#/features/notebooks/routes'

// Schemas
import { notebooksSearchSchema } from '#/features/notebooks/schemas/notebooks-search.schema'

/** Cadernos (regras de Cadernos): a aba fica no endereço (§6.1). */
export const Route = createFileRoute('/_private/notebooks/')({
  validateSearch: notebooksSearchSchema,
  component: NotebooksPage,
})
