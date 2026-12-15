import { createFileRoute } from '@tanstack/react-router'

// Pages
import { NotebookErrorsPage } from '#/features/notebooks/routes'

/**
 * O caderno de erros antes de resolver (regras de Cadernos, §5.7 a §5.9): as
 * questões da mais errada à menos errada. Fora da resolução do caderno, que
 * não tem filhos (o `_` tira a página de dentro dela).
 */
export const Route = createFileRoute('/_private/notebooks/$notebookId_/errors')({
  component: NotebookErrorsPage,
})
