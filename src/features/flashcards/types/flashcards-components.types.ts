// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type {
  DeckDiscipline,
  FlashcardCounts,
  FlashcardDeck,
  FlashcardSessionMode,
  NextIntervals,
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
  /** As disciplinas abertas (§2.4). */
  openIds: string[]
  /** Abre a disciplina fechada, ou fecha a aberta. */
  onToggle: (disciplineId: string) => void
}

/** Props da sessão de estudo. */
export type FlashcardSessionProps = {
  /** O curso ativo, ou `null` sem curso: todo o catálogo (regras de Flashcards, §2.5). */
  courseId: string | null
  mode: FlashcardSessionMode
  topicId: string | null
}

/** Props do card na tela. */
export type FlashcardStudyCardProps = {
  card: SessionCard
  /** Quando o card volta em cada botão: os do card, ou os da última revisão na sessão (§5.8 e §5.10). */
  intervals: NextIntervals
  flipped: boolean
  busy: boolean
  onFlip: () => void
  onAnswer: (grade: FlashcardGrade) => void
}

/** Props dos quatro botões (§5.6). */
export type FlashcardGradeButtonsProps = {
  intervals: NextIntervals
  busy: boolean
  onAnswer: (grade: FlashcardGrade) => void
}

/** Props do fim da sessão. */
export type SessionResultProps = {
  /** Quantos cards tiveram cada botão (§5.8). */
  counts: Record<FlashcardGrade, number>
  /** Quantos cards errados, sem repetir. */
  missed: number
  onReviewMissed: () => void
  /** O endereço da volta ao baralho: o assunto da sessão e as disciplinas abertas (§2.4). */
  deckSearch: { topicId?: string; open?: string[] }
}

/** Props da espera do card que volta (§5.9). */
export type SessionWaitingProps = {
  /** Quantos cards ainda voltam. */
  count: number
  /** Quando o próximo vence, em ISO. */
  nextAt: string
  onStop: () => void
}

/** Props do aviso dos cards que voltam em minutos (§4.7). */
export type ReturningNoticeProps = {
  count: number
  /** Quando o próximo vence, em ISO, ou `null` sem card voltando. */
  nextAt: string | null
  className?: string
}
