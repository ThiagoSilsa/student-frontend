import type { z } from 'zod'

import type {
  commentStatusSchema,
  questionCommentSchema,
  questionStatisticsSchema,
  weeklyScoreSchema,
} from '../schemas/community.schema'

/* Tipos da parte coletiva, derivados dos schemas. */

export type CommentStatus = z.infer<typeof commentStatusSchema>
export type QuestionComment = z.infer<typeof questionCommentSchema>
export type QuestionStatistics = z.infer<typeof questionStatisticsSchema>
export type WeeklyScore = z.infer<typeof weeklyScoreSchema>
