import { createFileRoute } from '@tanstack/react-router'

// Pages
import { LearnPage } from '#/features/learn/routes'

// Schemas
import { learnSearchSchema } from '#/features/learn/schemas/learn-search.schema'

/**
 * Aprendizado do curso ativo (regras de Aprendizado): o assunto, o modo, o
 * resumo a abrir e a busca ficam no endereço (§2.3, §6.1 e §7.3).
 */
export const Route = createFileRoute('/_private/learn')({
  validateSearch: learnSearchSchema,
  component: LearnPage,
})
