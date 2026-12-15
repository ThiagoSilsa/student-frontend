import { createFileRoute } from '@tanstack/react-router'

// Pages
import { QuizListPage } from '#/features/quiz/routes'

// Schemas
import { quizListSearchSchema } from '#/features/quiz/schemas/quiz-list-search.schema'

/** Os quizzes do curso ativo, com a disciplina escolhida no endereço (regras de Quiz, §2 e §2.4). */
export const Route = createFileRoute('/_private/quiz/')({
  validateSearch: quizListSearchSchema,
  component: QuizListPage,
})
