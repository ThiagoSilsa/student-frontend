import { createFileRoute } from '@tanstack/react-router'

// Pages
import { MockExamsPage } from '#/features/mock-exams/routes'

/** Simulados do curso ativo (regras de Simulados, §2). */
export const Route = createFileRoute('/_private/mock-exams/')({
  component: MockExamsPage,
})
