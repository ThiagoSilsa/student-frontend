/**
 * Os limites das preferências de estudo (regras de conta e privacidade, §4;
 * ADR 0006, decisão 1). Os dois começam em 20 (D24).
 */
export const DAILY_GOAL_LIMITS = { min: 5, max: 200, default: 20 } as const

/** O lote de flashcards do dia (regras de Flashcards, §4.1). */
export const FLASHCARDS_PER_DAY_LIMITS = { min: 5, max: 100, default: 20 } as const

/** As preferências de quem ainda não mudou nada. */
export const DEFAULT_STUDENT_PREFERENCES = {
  dailyGoal: DAILY_GOAL_LIMITS.default,
  flashcardsPerDay: FLASHCARDS_PER_DAY_LIMITS.default,
} as const
