import type { z } from 'zod'

import type { homeNextMockExamSchema, homeSummarySchema } from '../schemas/home.schema'

/* Tipos do Início, derivados dos schemas. */

export type HomeSummary = z.infer<typeof homeSummarySchema>
export type HomeNextMockExam = z.infer<typeof homeNextMockExamSchema>
