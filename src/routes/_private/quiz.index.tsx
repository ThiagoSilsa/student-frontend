import { createFileRoute } from '@tanstack/react-router'

// Pages
import { QuizListPage } from '#/features/quiz/routes'

/** Os quizzes do curso ativo (regras de Quiz, §2). */
export const Route = createFileRoute('/_private/quiz/')({
  component: QuizListPage,
})
