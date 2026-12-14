// Constants
import { FLASHCARDS_PER_DAY_LIMITS } from '#/shared/constants/student-preferences.constant'

// Lib
import { addCivilDays, brasiliaCivilDate } from './brasilia-week.lib'

// Types
import type { FlashcardReview } from '#/shared/types/student-activity.types'

/*
  A revisão espaçada dos flashcards (regras de Flashcards, §3 e §4; ADR 0005,
  decisões 1 e 2): o estado de cada card sai do histórico global de revisões,
  e o lote do dia junta os vencidos e os novos até o limite. É a especificação
  do cálculo no `student-backend`; o Início e Flashcards usam a mesma conta.
*/

/**
 * O lote do dia antes de o aluno ajustar (§4.1; D24). O limite em vigor é a
 * preferência do aluno (ADR 0006, decisão 1), que começa neste valor.
 */
export const FLASHCARDS_PER_DAY = FLASHCARDS_PER_DAY_LIMITS.default

/** A última caixa (§3.2). */
export const FLASHCARD_MAX_BOX = 5

/** Os dias até o card voltar, por caixa (§3.3): o índice 0 é a caixa 1. */
export const FLASHCARD_BOX_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const

/** A caixa a partir da qual o card está dominado (§3.4). */
const MASTERED_FROM_BOX = 4

/** O estado de um card já revisado. */
export type FlashcardState = {
  /** De 1 a 5 (§3.2). */
  box: number
  /** O dia de Brasília da última revisão, `AAAA-MM-DD`. */
  lastReviewedOn: string
  /** O dia em que o card volta (§3.3). */
  dueOn: string
}

/** A situação do card para o aluno (§3.4). */
export type FlashcardStatus = 'new' | 'learning' | 'mastered'

/**
 * O estado de cada card revisado, a partir do histórico, na ordem do tempo
 * (§3.2 e §3.3). O card que não aparece é novo.
 *
 * @param reviews - As revisões do aluno, em qualquer ordem.
 * @returns O estado por id de card.
 */
export function buildFlashcardStates(
  reviews: readonly FlashcardReview[],
): Map<string, FlashcardState> {
  const states = new Map<string, FlashcardState>()
  const ordered = [...reviews].sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt))
  for (const review of ordered) {
    const previous = states.get(review.flashcardId)
    const box = review.knew ? Math.min(FLASHCARD_MAX_BOX, (previous?.box ?? 0) + 1) : 1
    const lastReviewedOn = brasiliaCivilDate(new Date(review.reviewedAt))
    states.set(review.flashcardId, {
      box,
      lastReviewedOn,
      dueOn: addCivilDays(lastReviewedOn, FLASHCARD_BOX_INTERVAL_DAYS[box - 1]),
    })
  }
  return states
}

/**
 * A situação de um card (§3.4).
 *
 * @param state - O estado, ou `undefined` para o card nunca revisado.
 * @returns Novo, aprendendo ou dominado.
 */
export function flashcardStatus(state: FlashcardState | undefined): FlashcardStatus {
  if (!state) return 'new'
  return state.box >= MASTERED_FROM_BOX ? 'mastered' : 'learning'
}

/**
 * Se o card está vencido num dia (§3.3).
 *
 * @param state - O estado, ou `undefined` para o card novo (que não vence).
 * @param today - O dia, `AAAA-MM-DD`.
 * @returns Se o card volta naquele dia ou já devia ter voltado.
 */
export function isFlashcardDue(state: FlashcardState | undefined, today: string): boolean {
  return state !== undefined && state.dueOn <= today
}

/** O que o lote do dia precisa. */
export type DailyBatchInput = {
  /** Os ids dos cards do baralho do curso, na ordem do baralho. */
  deck: readonly string[]
  /** As revisões do aluno (globais). */
  reviews: readonly FlashcardReview[]
  /** Hoje em Brasília. */
  today: string
  /** O limite do dia (§4.1). */
  perDay: number
}

/** O lote do dia. */
export type DailyBatch = {
  /** Os cards que faltam hoje, na ordem em que entram (§4.2 e §4.3). */
  cardIds: string[]
  /** Os cards do baralho revisados hoje, por qualquer caminho (§4.3). */
  reviewedToday: number
}

/**
 * O lote do dia de um baralho (§4): os vencidos, do mais atrasado ao mais
 * recente (no mesmo dia, na ordem do baralho), depois os novos, na ordem do
 * baralho, até o limite menos os cards do baralho já revisados hoje.
 *
 * @param input - Baralho, revisões, hoje e limite.
 * @returns Os cards que faltam e quantos foram revisados hoje.
 */
export function buildDailyBatch(input: DailyBatchInput): DailyBatch {
  const { deck, reviews, today, perDay } = input
  const inDeck = new Set(deck)
  const reviewedTodayIds = new Set(
    reviews
      .filter((review) => inDeck.has(review.flashcardId))
      .filter((review) => brasiliaCivilDate(new Date(review.reviewedAt)) === today)
      .map((review) => review.flashcardId),
  )
  const states = buildFlashcardStates(reviews)
  const position = new Map(deck.map((id, index) => [id, index]))
  const unique = [...new Set(deck)]

  const due = unique
    .filter((id) => isFlashcardDue(states.get(id), today))
    .sort((a, b) => {
      const byDay = (states.get(a)?.dueOn ?? '').localeCompare(states.get(b)?.dueOn ?? '')
      return byDay !== 0 ? byDay : (position.get(a) ?? 0) - (position.get(b) ?? 0)
    })
  const fresh = unique.filter((id) => !states.has(id))
  const room = Math.max(0, perDay - reviewedTodayIds.size)

  return { cardIds: [...due, ...fresh].slice(0, room), reviewedToday: reviewedTodayIds.size }
}
