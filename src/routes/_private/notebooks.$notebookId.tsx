import { createFileRoute } from '@tanstack/react-router'

// Pages
import { NotebookQuestionsPage } from '#/features/questions/routes'

// Schemas
import { notebookSolveSearchSchema } from '#/features/questions/schemas/notebook-solve-search.schema'

/**
 * Resolver um caderno (regras de Cadernos, §4; regras de Questões, §4.8): a
 * mesma tela de Questões, com as questões do caderno. A posição fica no
 * endereço.
 */
export const Route = createFileRoute('/_private/notebooks/$notebookId')({
  validateSearch: notebookSolveSearchSchema,
  component: NotebookQuestionsPage,
})
