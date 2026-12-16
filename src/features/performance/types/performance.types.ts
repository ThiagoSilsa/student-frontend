import type { z } from 'zod'

// Constants
import type {
  SORT_DIRECTIONS,
  SUBJECT_PERIODS,
  SUBJECT_SORT_KEYS,
} from '../constants/performance.constants'

// Schemas
import type {
  mockExamHistoryItemSchema,
  mostMissedQuestionSchema,
  performanceAttemptSchema,
  performanceDisciplineSchema,
  performanceOutOfSyllabusSchema,
  performancePeriodSchema,
  performanceSchema,
  performanceSubjectsSchema,
  performanceTopicSchema,
  quizHistoryItemSchema,
} from '../schemas/performance.schema'

export type Performance = z.infer<typeof performanceSchema>
export type PerformanceSubjects = z.infer<typeof performanceSubjectsSchema>
export type PerformanceDiscipline = z.infer<typeof performanceDisciplineSchema>
export type PerformanceOutOfSyllabus = z.infer<typeof performanceOutOfSyllabusSchema>
export type PerformanceTopic = z.infer<typeof performanceTopicSchema>
export type PerformancePeriod = z.infer<typeof performancePeriodSchema>
export type PerformanceAttempt = z.infer<typeof performanceAttemptSchema>
export type MostMissedQuestion = z.infer<typeof mostMissedQuestionSchema>
export type MockExamHistoryItem = z.infer<typeof mockExamHistoryItemSchema>
export type QuizHistoryItem = z.infer<typeof quizHistoryItemSchema>

/** O período da aba por disciplina e assunto (§4.6). */
export type SubjectPeriod = (typeof SUBJECT_PERIODS)[number]

/** O que a aba pede ao servidor: o atalho, ou o personalizado com os dois dias (§4.6). */
export type SubjectPeriodRequest =
  { period: Exclude<SubjectPeriod, 'custom'> } | { period: 'custom'; from: string; to: string }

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

/** A coluna que ordena a tabela (§4.11). */
export type SubjectSortKey = (typeof SUBJECT_SORT_KEYS)[number]

/** A ordenação da tabela: a coluna e a direção; nula na ordem padrão (§4.11). */
export type SubjectSort = {
  key: SubjectSortKey
  direction: (typeof SORT_DIRECTIONS)[number]
} | null
