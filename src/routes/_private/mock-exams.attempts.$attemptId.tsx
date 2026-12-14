import { createFileRoute } from '@tanstack/react-router'

// Pages
import { MockExamAttemptPage } from '#/features/mock-exams/routes'

// Schemas
import { mockExamAttemptSearchSchema } from '#/features/mock-exams/schemas/mock-exam-attempt-search.schema'

/**
 * Uma tentativa (regras de Simulados, §4 e §7): a prova em andamento ou o
 * resultado. A questão aberta na revisão fica no endereço.
 */
export const Route = createFileRoute('/_private/mock-exams/attempts/$attemptId')({
  validateSearch: mockExamAttemptSearchSchema,
  component: MockExamAttemptPage,
})
