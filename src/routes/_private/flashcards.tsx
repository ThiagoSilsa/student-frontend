import { createFileRoute } from '@tanstack/react-router'

// Pages
import { FlashcardsPage } from '#/features/flashcards/routes'

// Schemas
import { flashcardsSearchSchema } from '#/features/flashcards/schemas/flashcards-search.schema'

/** Flashcards do curso ativo (regras de Flashcards): a sessão fica no endereço (§5.1). */
export const Route = createFileRoute('/_private/flashcards')({
  validateSearch: flashcardsSearchSchema,
  component: FlashcardsPage,
})
