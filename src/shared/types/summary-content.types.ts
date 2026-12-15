import type { z } from 'zod'

// Schemas
import type { summaryRefSchema, summaryViewSchema } from '../schemas/summary-content.schema'

/** Um resumo da questão, na correção (regras de Questões, §5.4). */
export type SummaryRef = z.infer<typeof summaryRefSchema>

/** O resumo para ler na janela (regras de Aprendizado, §3.6). */
export type SummaryView = z.infer<typeof summaryViewSchema>
