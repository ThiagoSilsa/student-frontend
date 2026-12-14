import type { z } from 'zod'

// Schemas
import type {
  attemptCorrectionSchema,
  attemptQuestionSchema,
  attemptResultSchema,
  attemptSummarySchema,
  attemptViewSchema,
  compositionLineSchema,
  cutoffConditionSchema,
  inProgressAttemptSchema,
  mockExamDetailSchema,
  mockExamListItemSchema,
  mockExamListSchema,
  mockExamVerdictSchema,
  savedChoiceSchema,
  scoreLineSchema,
  submitAttemptPayloadSchema,
} from '../schemas/mock-exams.schema'

export type MockExamVerdict = z.infer<typeof mockExamVerdictSchema>
export type AttemptSummary = z.infer<typeof attemptSummarySchema>
export type InProgressAttempt = z.infer<typeof inProgressAttemptSchema>
export type MockExamListItem = z.infer<typeof mockExamListItemSchema>
export type MockExamList = z.infer<typeof mockExamListSchema>
export type CompositionLine = z.infer<typeof compositionLineSchema>
export type MockExamDetail = z.infer<typeof mockExamDetailSchema>
export type ScoreLine = z.infer<typeof scoreLineSchema>
export type CutoffCondition = z.infer<typeof cutoffConditionSchema>
export type AttemptResult = z.infer<typeof attemptResultSchema>
export type AttemptCorrection = z.infer<typeof attemptCorrectionSchema>
export type AttemptQuestion = z.infer<typeof attemptQuestionSchema>
export type AttemptView = z.infer<typeof attemptViewSchema>
export type SavedChoice = z.infer<typeof savedChoiceSchema>
export type SubmitAttemptPayload = z.infer<typeof submitAttemptPayloadSchema>
export type Cutoff = NonNullable<MockExamDetail['cutoff']>
