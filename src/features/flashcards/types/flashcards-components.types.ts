// Types
import type {
  DeckDiscipline,
  FlashcardCounts,
  FlashcardDeck,
  FlashcardSessionMode,
  SessionCard,
} from './flashcards.types'

/** Props do card do lote do dia. */
export type DeckBatchCardProps = {
  deck: FlashcardDeck
}

/** Props das contagens do baralho. */
export type DeckCountsProps = {
  counts: FlashcardCounts
}

/** Props do baralho por disciplina e assunto. */
export type DeckTopicsProps = {
  disciplines: DeckDiscipline[]
}

/** Props da sessão de estudo. */
export type FlashcardSessionProps = {
  courseId: string
  mode: FlashcardSessionMode
  topicId: string | null
}

/** Props do card na tela. */
export type FlashcardStudyCardProps = {
  card: SessionCard
  flipped: boolean
  busy: boolean
  onFlip: () => void
  onAnswer: (knew: boolean) => void
}

/** Props do fim da sessão. */
export type SessionResultProps = {
  knew: number
  missed: number
  onReviewMissed: () => void
}
