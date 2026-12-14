import { createFileRoute } from '@tanstack/react-router'

// Pages
import { PerformancePage } from '#/features/performance/routes'

// Schemas
import { performanceSearchSchema } from '#/features/performance/schemas/performance-search.schema'

/** Desempenho (regras de Desempenho): a aba, a disciplina e o período no endereço (§9). */
export const Route = createFileRoute('/_private/performance')({
  validateSearch: performanceSearchSchema,
  component: PerformancePage,
})
