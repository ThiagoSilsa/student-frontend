import type { z } from 'zod'

// Schemas
import type {
  choiceItemViewSchema,
  choiceQuizDetailSchema,
  classifyItemViewSchema,
  classifyQuizDetailSchema,
  quizAnswerPayloadSchema,
  quizBreakdownLineSchema,
  quizCorrectionSchema,
  quizDetailSchema,
  quizDisciplineGroupSchema,
  quizItemStateSchema,
  quizKindSchema,
  quizListItemSchema,
  quizListOptionSchema,
  quizListSchema,
  quizStatsSchema,
} from '../schemas/quiz.schema'

export type QuizKind = z.infer<typeof quizKindSchema>
export type QuizStats = z.infer<typeof quizStatsSchema>
export type QuizListItem = z.infer<typeof quizListItemSchema>
export type QuizDisciplineGroup = z.infer<typeof quizDisciplineGroupSchema>
export type QuizList = z.infer<typeof quizListSchema>
export type QuizItemState = z.infer<typeof quizItemStateSchema>
export type ClassifyItemView = z.infer<typeof classifyItemViewSchema>
export type ChoiceItemView = z.infer<typeof choiceItemViewSchema>
export type QuizBreakdownLine = z.infer<typeof quizBreakdownLineSchema>
export type QuizListOption = z.infer<typeof quizListOptionSchema>
export type ClassifyQuizDetail = z.infer<typeof classifyQuizDetailSchema>
export type ChoiceQuizDetail = z.infer<typeof choiceQuizDetailSchema>
export type QuizDetail = z.infer<typeof quizDetailSchema>
export type QuizAnswerPayload = z.infer<typeof quizAnswerPayloadSchema>
export type QuizCorrection = z.infer<typeof quizCorrectionSchema>
