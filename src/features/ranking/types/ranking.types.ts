import type { z } from 'zod'

// Schemas
import type {
  rankingEntrySchema,
  rankingSchema,
  rankingWeekSchema,
} from '../schemas/ranking.schema'

export type Ranking = z.infer<typeof rankingSchema>
export type RankingWeek = z.infer<typeof rankingWeekSchema>
export type RankingEntry = z.infer<typeof rankingEntrySchema>
