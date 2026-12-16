import type { z } from 'zod'

// Schemas
import type { questionsShortcutScopeSchema } from '#/shared/schemas/questions-shortcut.schema'

/** O escopo de um atalho para Questões (regras de Cadernos, §5.14, e de Desempenho, §4.21). */
export type QuestionsShortcutScope = z.infer<typeof questionsShortcutScopeSchema>
