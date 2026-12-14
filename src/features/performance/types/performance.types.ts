import type { z } from 'zod'

// Schemas
import type {
  mockExamHistoryItemSchema,
  mostMissedQuestionSchema,
  performanceAttemptSchema,
  performanceDisciplineSchema,
  performancePeriodSchema,
  performanceSchema,
  performanceTopicSchema,
  quizHistoryItemSchema,
} from '../schemas/performance.schema'

export type Performance = z.infer<typeof performanceSchema>
export type PerformanceDiscipline = z.infer<typeof performanceDisciplineSchema>
export type PerformanceTopic = z.infer<typeof performanceTopicSchema>
export type PerformancePeriod = z.infer<typeof performancePeriodSchema>
export type PerformanceAttempt = z.infer<typeof performanceAttemptSchema>
export type MostMissedQuestion = z.infer<typeof mostMissedQuestionSchema>
export type MockExamHistoryItem = z.infer<typeof mockExamHistoryItemSchema>
export type QuizHistoryItem = z.infer<typeof quizHistoryItemSchema>

/** Os números de uma linha de disciplina ou assunto (regras de Desempenho, §4.2). */
export type RateLine = Pick<
  PerformanceTopic,
  'answered' | 'correct' | 'questions' | 'pendingErrors'
>

/** A situação de uma linha (§4.3). */
export type AccuracyStatus = 'few' | 'good' | 'fair' | 'attention'

/** As abas da página (§9). */
export type PerformanceTab = 'subjects' | 'evolution' | 'missed' | 'mock-exams' | 'quizzes'

/** O agrupamento da evolução (§5.1). */
export type EvolutionPeriod = 'day' | 'week'
