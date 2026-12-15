import { createFileRoute } from '@tanstack/react-router'

// Pages
import { NotebookQuestionsPage } from '#/features/questions/routes'

// Schemas
import { notebookSolveSearchSchema } from '#/features/questions/schemas/notebook-solve-search.schema'

/**
 * Resolver um caderno (regras de Cadernos, §4 e §4.7; regras de Questões,
 * §4.8): as mesmas páginas de Questões, com as questões do caderno. A página e
 * o tamanho ficam no endereço; a posição do "Continuar" abre a página dela.
 */
export const Route = createFileRoute('/_private/notebooks/$notebookId')({
  validateSearch: notebookSolveSearchSchema,
  component: NotebookQuestionsPage,
})
