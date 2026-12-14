import type { z } from 'zod'

import type {
  learnDisciplineSchema,
  learnIndexSchema,
  learnMindMapBranchSchema,
  learnMindMapSchema,
  learnSearchResultSchema,
  learnSummarySchema,
  learnTopicSchema,
  learnTopicViewSchema,
  searchGroupSchema,
  searchPointSchema,
  summaryPracticeSchema,
  summaryReviewResultSchema,
} from '../schemas/learn.schema'

/* Tipos do Aprendizado, derivados dos schemas do contrato. */

export type LearnTopic = z.infer<typeof learnTopicSchema>
export type LearnDiscipline = z.infer<typeof learnDisciplineSchema>
export type LearnIndex = z.infer<typeof learnIndexSchema>
export type LearnSummary = z.infer<typeof learnSummarySchema>
export type SummaryPractice = z.infer<typeof summaryPracticeSchema>
export type LearnMindMap = z.infer<typeof learnMindMapSchema>
export type LearnMindMapBranch = z.infer<typeof learnMindMapBranchSchema>
export type LearnTopicView = z.infer<typeof learnTopicViewSchema>
export type SearchPoint = z.infer<typeof searchPointSchema>
export type SearchGroup = z.infer<typeof searchGroupSchema>
export type LearnSearchResult = z.infer<typeof learnSearchResultSchema>
export type SummaryReviewResult = z.infer<typeof summaryReviewResultSchema>

/** O modo do assunto aberto (§6.1). */
export type LearnView = 'summaries' | 'map'
