import type { z } from 'zod'

import type {
  homeCourseSchema,
  homeNextMockExamSchema,
  homeRhythmDaySchema,
  homeSummarySchema,
} from '../schemas/home.schema'

/* Tipos do Início, derivados dos schemas. */

export type HomeSummary = z.infer<typeof homeSummarySchema>
export type HomeNextMockExam = z.infer<typeof homeNextMockExamSchema>
export type HomeCourse = z.infer<typeof homeCourseSchema>
export type HomeRhythmDay = z.infer<typeof homeRhythmDaySchema>
export type HomeContinueStudying = NonNullable<HomeSummary['continueStudying']>
