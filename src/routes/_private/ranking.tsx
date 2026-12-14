import { createFileRoute } from '@tanstack/react-router'

// Pages
import { RankingPage } from '#/features/ranking/routes'

// Schemas
import { rankingSearchSchema } from '#/features/ranking/schemas/ranking-search.schema'

/** Ranking (regras de Ranking): a semana escolhida fica no endereço (§6). */
export const Route = createFileRoute('/_private/ranking')({
  validateSearch: rankingSearchSchema,
  component: RankingPage,
})
