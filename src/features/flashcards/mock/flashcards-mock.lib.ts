// Lib
import { brasiliaCivilDate } from '#/shared/lib/brasilia-week.lib'
import {
  buildDailyBatch,
  buildFlashcardStates,
  flashcardStatus,
  isFlashcardDue,
} from '#/shared/lib/flashcard-review.lib'
import type { FlashcardState } from '#/shared/lib/flashcard-review.lib'

// Types
import type { FlashcardReview } from '#/shared/types/student-activity.types'
import type { Flashcard, StudyCatalog } from '#/shared/types/study-catalog.types'
import type {
  FlashcardCounts,
  FlashcardDeck,
  FlashcardSession,
  FlashcardSessionMode,
  ReviewFlashcardResult,
  SessionCard,
} from '../types/flashcards.types'

/*
  As contas das rotas de Flashcards (regras de Flashcards), em funções puras:
  o baralho do curso com as contagens e o lote do dia, a fila de uma sessão e
  o estado do card depois de uma revisão. A revisão espaçada é a de
  `shared/lib/flashcard-review.lib.ts` (ADR 0005, decisão 2), a mesma do Início.
*/

/** O que as contas do baralho precisam. */
export type DeckInput = {
  catalog: StudyCatalog
  courseId: string
  /** As revisões do aluno (globais). */
  reviews: readonly FlashcardReview[]
  now: Date
  /** O limite do lote do dia (§4.1). */
  perDay: number
}

/**
 * Os cards do baralho do curso, na ordem do baralho (§2.1).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso.
 * @returns Os cards.
 */
export function deckOf(catalog: StudyCatalog, courseId: string): Flashcard[] {
  return catalog.flashcards.filter((card) => card.courseIds.includes(courseId))
}

/** As contagens de um conjunto de cards (§2.2 e §3.4). */
function countCards(
  cards: readonly Flashcard[],
  states: ReadonlyMap<string, FlashcardState>,
  today: string,
): FlashcardCounts {
  const counts: FlashcardCounts = { total: 0, new: 0, learning: 0, mastered: 0, due: 0 }
  for (const card of cards) {
    const state = states.get(card.id)
    counts.total += 1
    counts[flashcardStatus(state)] += 1
    if (isFlashcardDue(state, today)) counts.due += 1
  }
  return counts
}

/**
 * O baralho do curso, por disciplina e assunto na ordem da classificação, com
 * as contagens e o lote do dia (§2.2 e §4).
 *
 * @param input - Catálogo, curso, revisões, instante e limite.
 * @returns O baralho.
 */
export function buildDeck(input: DeckInput): FlashcardDeck {
  const { catalog, courseId, reviews, now, perDay } = input
  const today = brasiliaCivilDate(now)
  const cards = deckOf(catalog, courseId)
  const states = buildFlashcardStates(reviews)
  const batch = buildDailyBatch({ deck: cards.map((card) => card.id), reviews, today, perDay })

  const topics = catalog.topics
    .filter((topic) => cards.some((card) => card.topicId === topic.id))
    .sort((a, b) => a.order - b.order)
  const disciplines = catalog.disciplines
    .filter((discipline) => topics.some((topic) => topic.disciplineId === discipline.id))
    .sort((a, b) => a.order - b.order)
    .map((discipline) => ({
      id: discipline.id,
      name: discipline.name,
      topics: topics
        .filter((topic) => topic.disciplineId === discipline.id)
        .map((topic) => ({
          id: topic.id,
          name: topic.name,
          counts: countCards(
            cards.filter((card) => card.topicId === topic.id),
            states,
            today,
          ),
        })),
    }))

  return {
    courseId,
    today,
    perDay,
    remainingToday: batch.cardIds.length,
    reviewedToday: batch.reviewedToday,
    counts: countCards(cards, states, today),
    disciplines,
  }
}

/** O que a fila de uma sessão precisa (§5.1). */
export type SessionInput = DeckInput & {
  mode: FlashcardSessionMode
  /** O assunto, no modo `topic`. */
  topicId: string | null
}

/**
 * A fila de uma sessão (§5.1): o que falta do lote do dia, ou todos os cards
 * de um assunto do baralho, na ordem do baralho.
 *
 * @param input - Baralho, revisões, modo e assunto.
 * @returns A sessão; um assunto fora do baralho dá a fila vazia.
 */
export function buildSession(input: SessionInput): FlashcardSession {
  const { catalog, courseId, reviews, now, perDay, mode, topicId } = input
  const cards = deckOf(catalog, courseId)
  const states = buildFlashcardStates(reviews)
  const byId = new Map(cards.map((card) => [card.id, card]))

  const picked =
    mode === 'today'
      ? buildDailyBatch({
          deck: cards.map((card) => card.id),
          reviews,
          today: brasiliaCivilDate(now),
          perDay,
        }).cardIds.flatMap((id) => byId.get(id) ?? [])
      : cards.filter((card) => card.topicId === topicId)

  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const disciplines = new Map(catalog.disciplines.map((item) => [item.id, item]))
  const toSessionCard = (card: Flashcard): SessionCard[] => {
    const topic = topics.get(card.topicId)
    const discipline = disciplines.get(topic?.disciplineId ?? '')
    if (!topic || !discipline) return []
    return [
      {
        id: card.id,
        topicId: topic.id,
        topicName: topic.name,
        disciplineName: discipline.name,
        front: card.front,
        back: card.back,
        status: flashcardStatus(states.get(card.id)),
      },
    ]
  }

  return {
    mode,
    topicId: mode === 'topic' ? topicId : null,
    cards: picked.flatMap(toSessionCard),
  }
}

/**
 * O estado do card depois de uma revisão nova (§3.2 e §3.3).
 *
 * @param reviews - As revisões do aluno, já com a nova.
 * @param review - A revisão nova.
 * @returns A caixa, o dia de volta e a situação.
 */
export function reviewResult(
  reviews: readonly FlashcardReview[],
  review: FlashcardReview,
): ReviewFlashcardResult {
  const state = buildFlashcardStates(
    reviews.filter((item) => item.flashcardId === review.flashcardId),
  ).get(review.flashcardId)
  return {
    flashcardId: review.flashcardId,
    knew: review.knew,
    reviewedAt: review.reviewedAt,
    box: state?.box ?? 1,
    dueOn: state?.dueOn ?? brasiliaCivilDate(new Date(review.reviewedAt)),
    status: flashcardStatus(state),
  }
}
