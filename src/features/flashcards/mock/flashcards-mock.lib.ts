// Lib
import { brasiliaCivilDate } from '#/shared/lib/brasilia-week.lib'
import {
  FLASHCARD_START_EASE,
  buildDailyBatch,
  buildFlashcardStates,
  dueOf,
  flashcardStatus,
  isFlashcardDue,
  nextIntervals,
} from '#/shared/lib/flashcard-review.lib'
import type { FlashcardState } from '#/shared/lib/flashcard-review.lib'
import { buildDisciplineScheme, groupTopicsByDiscipline } from '#/shared/lib/course-syllabus.lib'

// Mocks
import { isInScope } from '#/shared/mocks/demo-world'

// Types
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'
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
  /** O curso ativo, ou `null` sem curso: todos os cards do catálogo (§2.5). */
  courseId: string | null
  /** As revisões do aluno (globais). */
  reviews: readonly FlashcardReview[]
  now: Date
  /** O limite de cards novos do dia (§4.5). */
  perDay: number
}

/**
 * Os cards do baralho do curso, na ordem do baralho (§2.1); sem curso, os de
 * todo o catálogo (§2.5).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso, ou `null` sem curso.
 * @returns Os cards.
 */
export function deckOf(catalog: StudyCatalog, courseId: string | null): Flashcard[] {
  return catalog.flashcards.filter((card) => isInScope(card, courseId))
}

/** As contagens de um conjunto de cards (§2.2 e §3.4). */
function countCards(
  cards: readonly Flashcard[],
  states: ReadonlyMap<string, FlashcardState>,
  now: Date,
): FlashcardCounts {
  const counts: FlashcardCounts = { total: 0, new: 0, learning: 0, mastered: 0, due: 0 }
  for (const card of cards) {
    const state = states.get(card.id)
    counts.total += 1
    counts[flashcardStatus(state)] += 1
    if (isFlashcardDue(state, now)) counts.due += 1
  }
  return counts
}

/**
 * O baralho do curso, por disciplina e assunto, com as contagens e o lote do
 * dia (§2.2 e §4). As disciplinas são as do edital do curso, na ordem dele,
 * e os assuntos seguem a ordem do edital (§2.7; cursos e recorte, §5.18).
 *
 * @param input - Catálogo, curso, revisões, instante e limite.
 * @returns O baralho.
 */
export function buildDeck(input: DeckInput): FlashcardDeck {
  const { catalog, courseId, reviews, now, perDay } = input
  const today = brasiliaCivilDate(now)
  const cards = deckOf(catalog, courseId)
  const states = buildFlashcardStates(reviews)
  const batch = buildDailyBatch({ deck: cards.map((card) => card.id), reviews, now, perDay })

  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const disciplines = groupTopicsByDiscipline(
    buildDisciplineScheme(catalog, courseId),
    cards.map((card) => card.topicId).filter((topicId) => topics.has(topicId)),
  ).map(({ discipline, topicIds }) => ({
    id: discipline.id,
    name: discipline.name,
    topics: topicIds.map((topicId) => ({
      id: topicId,
      name: topics.get(topicId)?.name ?? '',
      counts: countCards(
        cards.filter((card) => card.topicId === topicId),
        states,
        now,
      ),
    })),
  }))

  return {
    courseId,
    today,
    perDay,
    remainingToday: batch.cardIds.length,
    reviewToday: batch.dueCount,
    newToday: batch.newCount,
    reviewedToday: batch.reviewedToday,
    returningCount: batch.returningCount,
    nextReturnAt: batch.nextReturnAt,
    counts: countCards(cards, states, now),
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
          now,
          perDay,
        }).cardIds.flatMap((id) => byId.get(id) ?? [])
      : cards.filter((card) => card.topicId === topicId)

  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  // §2.7: o card diz a disciplina do edital do curso.
  const scheme = buildDisciplineScheme(catalog, courseId)
  const toSessionCard = (card: Flashcard): SessionCard[] => {
    const topic = topics.get(card.topicId)
    const discipline = scheme.disciplineOf(card.topicId)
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
        // §5.6 e §5.10: a tela só mostra os intervalos; a conta é a do §3.9.
        nextIntervals: nextIntervals(states.get(card.id)),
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
 * O estado do card depois de uma revisão nova (§3.5, §3.6, §3.9 e §3.10),
 * com os intervalos dos botões na próxima revisão (§5.8 e §5.9).
 *
 * @param reviews - As revisões do aluno, já com a nova.
 * @param review - A revisão nova, com o botão.
 * @returns O intervalo, o fator, quando o card vence, a situação e os próximos intervalos.
 */
export function reviewResult(
  reviews: readonly FlashcardReview[],
  review: FlashcardReview & { grade: FlashcardGrade },
): ReviewFlashcardResult {
  const state = buildFlashcardStates(
    reviews.filter((item) => item.flashcardId === review.flashcardId),
  ).get(review.flashcardId)
  // O card acabou de ser revisado: o estado existe; o padrão só protege o tipo.
  const schedule = state ?? {
    intervalDays: 1,
    ease: FLASHCARD_START_EASE,
    streak: 0,
    stepMinutes: null,
  }
  const due = state ?? dueOf(schedule, review.reviewedAt)
  return {
    flashcardId: review.flashcardId,
    grade: review.grade,
    knew: review.knew,
    reviewedAt: review.reviewedAt,
    interval:
      schedule.stepMinutes !== null
        ? { unit: 'minutes', value: schedule.stepMinutes }
        : { unit: 'days', value: schedule.intervalDays },
    ease: schedule.ease,
    dueAt: due.dueAt,
    dueOn: due.dueOn,
    status: flashcardStatus(state),
    nextIntervals: nextIntervals(state),
  }
}
