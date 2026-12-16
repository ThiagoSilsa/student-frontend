import { createFileRoute } from '@tanstack/react-router'

// Pages
import { MockExamDetailPage } from '#/features/mock-exams/routes'

/** O simulado: as regras, começar e as tentativas (regras de Simulados, §3 e §8). */
export const Route = createFileRoute('/_private/mock-exams/$mockExamId')({
  component: MockExamDetailPage,
})
