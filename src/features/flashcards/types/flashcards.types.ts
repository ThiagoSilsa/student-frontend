import type { z } from 'zod'

import type {
  deckDisciplineSchema,
  deckTopicSchema,
  flashcardCountsSchema,
  flashcardDeckSchema,
  flashcardIntervalSchema,
  flashcardSessionModeSchema,
  flashcardSessionSchema,
  nextIntervalsSchema,
  reviewFlashcardResultSchema,
  sessionCardSchema,
} from '../schemas/flashcards.schema'

/* Tipos de Flashcards, derivados dos schemas do contrato. */

export type FlashcardCounts = z.infer<typeof flashcardCountsSchema>
export type DeckTopic = z.infer<typeof deckTopicSchema>
export type DeckDiscipline = z.infer<typeof deckDisciplineSchema>
export type FlashcardDeck = z.infer<typeof flashcardDeckSchema>
export type FlashcardSessionMode = z.infer<typeof flashcardSessionModeSchema>
export type FlashcardSession = z.infer<typeof flashcardSessionSchema>
export type SessionCard = z.infer<typeof sessionCardSchema>
export type FlashcardInterval = z.infer<typeof flashcardIntervalSchema>
export type NextIntervals = z.infer<typeof nextIntervalsSchema>
export type ReviewFlashcardResult = z.infer<typeof reviewFlashcardResultSchema>
