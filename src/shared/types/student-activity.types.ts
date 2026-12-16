import type { z } from 'zod'

import type {
  answerOriginSchema,
  flashcardGradeSchema,
  flashcardReviewSchema,
  mockExamAttemptSchema,
  mockExamDraftSchema,
  questionAnswerSchema,
  quizAnswerSchema,
  studentActivitySchema,
  summaryReviewSchema,
} from '../schemas/student-activity.schema'

/* Tipos da atividade do aluno, derivados dos schemas (ADR 0002, decisão 6). */

export type AnswerOrigin = z.infer<typeof answerOriginSchema>
export type QuestionAnswer = z.infer<typeof questionAnswerSchema>
export type MockExamAttempt = z.infer<typeof mockExamAttemptSchema>
export type MockExamDraft = z.infer<typeof mockExamDraftSchema>
export type QuizAnswer = z.infer<typeof quizAnswerSchema>
export type SummaryReview = z.infer<typeof summaryReviewSchema>
export type FlashcardGrade = z.infer<typeof flashcardGradeSchema>
export type FlashcardReview = z.infer<typeof flashcardReviewSchema>
export type StudentActivity = z.infer<typeof studentActivitySchema>
