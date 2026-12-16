import { createFileRoute } from '@tanstack/react-router'

// Pages
import { QuizPage } from '#/features/quiz/routes'

/** Um quiz: a apresentação, a rodada e o resultado (regras de Quiz, §4 a §7). */
export const Route = createFileRoute('/_private/quiz/$quizId')({
  component: QuizPage,
})
