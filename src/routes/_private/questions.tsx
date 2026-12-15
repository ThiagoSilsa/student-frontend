import { createFileRoute } from '@tanstack/react-router'

// Pages
import { QuestionsPage } from '#/features/questions/routes'

// Schemas
import { questionsSearchSchema } from '#/features/questions/schemas/questions-search.schema'

/**
 * Questões (regras de Questões): os filtros, a página e o tamanho dela ficam
 * no endereço (§3.4 e §3.8). O `topicId` também chega do "Continuar de onde
 * parou" do Início.
 */
export const Route = createFileRoute('/_private/questions')({
  validateSearch: questionsSearchSchema,
  component: QuestionsPage,
})
