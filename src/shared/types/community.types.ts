import type { z } from 'zod'

import type {
  commentLikeSchema,
  commentReportSchema,
  commentStatusSchema,
  questionCommentSchema,
  questionReportSchema,
  questionReportStatusSchema,
  questionReportTypeSchema,
  questionStatisticsSchema,
  studentCommunitySchema,
  weeklyScoreSchema,
} from '../schemas/community.schema'

/* Tipos da parte coletiva, derivados dos schemas. */

export type CommentStatus = z.infer<typeof commentStatusSchema>
export type QuestionComment = z.infer<typeof questionCommentSchema>
export type QuestionStatistics = z.infer<typeof questionStatisticsSchema>
export type WeeklyScore = z.infer<typeof weeklyScoreSchema>
export type QuestionReportType = z.infer<typeof questionReportTypeSchema>
export type QuestionReportStatus = z.infer<typeof questionReportStatusSchema>
export type QuestionReport = z.infer<typeof questionReportSchema>
export type CommentReport = z.infer<typeof commentReportSchema>
export type CommentLike = z.infer<typeof commentLikeSchema>
export type StudentCommunity = z.infer<typeof studentCommunitySchema>
