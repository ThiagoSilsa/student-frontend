import { describe, expect, it } from 'vitest'

import { questionsShortcutScopeSchema } from './questions-shortcut.schema'

describe('questionsShortcutScopeSchema (regras de Cadernos, §5.14, e de Desempenho, §4.21)', () => {
  it('aceita "course", "all" e nulo', () => {
    expect(questionsShortcutScopeSchema.parse('course')).toBe('course')
    expect(questionsShortcutScopeSchema.parse('all')).toBe('all')
    expect(questionsShortcutScopeSchema.parse(null)).toBeNull()
  })

  it('recusa outro valor e a ausência', () => {
    expect(questionsShortcutScopeSchema.safeParse('x').success).toBe(false)
    expect(questionsShortcutScopeSchema.safeParse(undefined).success).toBe(false)
  })
})
