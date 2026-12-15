// Constants
import { FLASHCARDS_PER_DAY_LIMITS } from '#/shared/constants/student-preferences.constant'

// Lib
import { addCivilDays, brasiliaCivilDate } from './brasilia-week.lib'

// Types
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'

/*
  A revisão espaçada dos flashcards (regras de Flashcards, §3 e §4; ADR 0005,
  decisão 1 e adendo de 2026-12-15): o estado de cada card sai do histórico
  global de revisões, num SM-2 simplificado com quatro botões, e o lote do dia
  junta os vencidos e os novos até o limite. É a especificação do cálculo no
  `student-backend`; o Início e Flashcards usam a mesma conta.
*/

/**
 * O lote do dia antes de o aluno ajustar (§4.1; D24). O limite em vigor é a
 * preferência do aluno (ADR 0006, decisão 1), que começa neste valor.
 */
export const FLASHCARDS_PER_DAY = FLASHCARDS_PER_DAY_LIMITS.default

/** Os quatro botões, na ordem da tela (§5.6). */
export const FLASHCARD_GRADES = [
  'again',
  'hard',
  'good',
  'easy',
] as const satisfies readonly FlashcardGrade[]

/** O fator de facilidade do card que começa (§3.5). */
export const FLASHCARD_START_EASE = 2.5

/** O menor fator de facilidade (§3.5). */
export const FLASHCARD_MIN_EASE = 1.3

/** O maior intervalo, em dias (§3.5). */
export const FLASHCARD_MAX_INTERVAL_DAYS = 365

/** Os intervalos do card novo ou que recomeçou, por botão (§3.5). */
export const FLASHCARD_FIRST_INTERVAL_DAYS: Readonly<Record<FlashcardGrade, number>> = {
  again: 1,
  hard: 2,
  good: 3,
  easy: 5,
}

/** Quanto cada botão muda o fator (§3.5). */
const EASE_CHANGE: Readonly<Record<FlashcardGrade, number>> = {
  again: -0.2,
  hard: -0.15,
  good: 0,
  easy: 0.15,
}

/** O multiplicador de Difícil (§3.5). */
const HARD_FACTOR = 1.2

/** O bônus de Fácil sobre o fator (§3.5). */
const EASY_BONUS = 1.3

/** O intervalo a partir do qual o card está dominado (§3.7). */
export const FLASHCARD_MASTERED_FROM_DAYS = 14

/** Os intervalos das caixas da regra antiga, para as revisões sem botão (§3.8). */
export const LEGACY_BOX_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const

/** O agendamento de um card: o que a próxima revisão usa (§3.5). */
export type FlashcardSchedule = {
  /** O intervalo atual, em dias. */
  intervalDays: number
  /** O fator de facilidade, de 1,3 para cima. */
  ease: number
  /** Os acertos seguidos desde o último Errei; zero é o card que recomeçou. */
  streak: number
}

/** O estado de um card já revisado. */
export type FlashcardState = FlashcardSchedule & {
  /** O dia de Brasília da última revisão, `AAAA-MM-DD`. */
  lastReviewedOn: string
  /** O dia em que o card volta (§3.6). */
  dueOn: string
}

/** Os dias até o card voltar, para cada botão (§5.6). */
export type NextIntervals = Record<FlashcardGrade, number>

/** A situação do card para o aluno (§3.7). */
export type FlashcardStatus = 'new' | 'learning' | 'mastered'

/** O intervalo inteiro, até o máximo (§3.5). */
function capInterval(days: number): number {
  return Math.min(FLASHCARD_MAX_INTERVAL_DAYS, Math.round(days))
}

/** O fator com duas casas, sem o resto da conta em ponto flutuante. */
function roundEase(ease: number): number {
  return Math.round(ease * 100) / 100
}

/**
 * Os dias até o card voltar, para cada botão (§3.5): fixos no card novo e no
 * que recomeçou; senão, a partir do intervalo e do fator atuais, cada botão ao
 * menos um dia depois do anterior, até o teto de 365 dias, onde eles podem
 * empatar.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @returns Os dias de cada botão.
 */
export function nextIntervals(schedule: FlashcardSchedule | undefined): NextIntervals {
  if (!schedule || schedule.streak === 0) return { ...FLASHCARD_FIRST_INTERVAL_DAYS }
  const { intervalDays: interval, ease } = schedule
  const hard = capInterval(Math.max(interval + 1, interval * HARD_FACTOR))
  const good = capInterval(Math.max(hard + 1, interval * ease))
  const easy = capInterval(Math.max(good + 1, interval * ease * EASY_BONUS))
  return { again: FLASHCARD_FIRST_INTERVAL_DAYS.again, hard, good, easy }
}

/**
 * O agendamento depois de um botão (§3.5): o intervalo do botão, o fator
 * ajustado (nunca abaixo de 1,3) e os acertos seguidos (Errei zera).
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @param grade - O botão.
 * @returns O agendamento novo.
 */
export function applyGrade(
  schedule: FlashcardSchedule | undefined,
  grade: FlashcardGrade,
): FlashcardSchedule {
  const ease = schedule?.ease ?? FLASHCARD_START_EASE
  return {
    intervalDays: nextIntervals(schedule)[grade],
    ease: Math.max(FLASHCARD_MIN_EASE, roundEase(ease + EASE_CHANGE[grade])),
    streak: grade === 'again' ? 0 : (schedule?.streak ?? 0) + 1,
  }
}

/**
 * O agendamento depois de uma revisão gravada antes dos quatro botões (§3.8):
 * "não sabia" vale Errei sem mexer no fator; "sabia" leva ao intervalo da
 * caixa seguinte da regra antiga (o primeiro maior que o atual, até 30 dias).
 * Assim, o card que só tem revisões antigas volta no mesmo dia de antes.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @param knew - Se o aluno sabia.
 * @returns O agendamento novo.
 */
export function applyLegacyReview(
  schedule: FlashcardSchedule | undefined,
  knew: boolean,
): FlashcardSchedule {
  const ease = schedule?.ease ?? FLASHCARD_START_EASE
  if (!knew) return { intervalDays: LEGACY_BOX_INTERVAL_DAYS[0], ease, streak: 0 }
  const current = schedule?.intervalDays ?? 0
  const next =
    LEGACY_BOX_INTERVAL_DAYS.find((days) => days > current) ??
    LEGACY_BOX_INTERVAL_DAYS[LEGACY_BOX_INTERVAL_DAYS.length - 1]
  return { intervalDays: next, ease, streak: (schedule?.streak ?? 0) + 1 }
}

/**
 * O estado de cada card revisado, a partir do histórico, na ordem do tempo
 * (§3.5, §3.6 e §3.8). O card que não aparece é novo.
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
    const schedule = review.grade
      ? applyGrade(previous, review.grade)
      : applyLegacyReview(previous, review.knew)
    const lastReviewedOn = brasiliaCivilDate(new Date(review.reviewedAt))
    states.set(review.flashcardId, {
      ...schedule,
      lastReviewedOn,
      dueOn: addCivilDays(lastReviewedOn, schedule.intervalDays),
    })
  }
  return states
}

/**
 * A situação de um card (§3.7).
 *
 * @param state - O estado, ou `undefined` para o card nunca revisado.
 * @returns Novo, aprendendo ou dominado.
 */
export function flashcardStatus(state: FlashcardSchedule | undefined): FlashcardStatus {
  if (!state) return 'new'
  return state.intervalDays >= FLASHCARD_MASTERED_FROM_DAYS ? 'mastered' : 'learning'
}

/**
 * Se o card está vencido num dia (§3.6).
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
  /** O limite de cards novos do dia (§4.5). */
  perDay: number
}

/** O lote do dia. */
export type DailyBatch = {
  /** Os cards que faltam hoje, na ordem em que entram: os vencidos e depois os novos (§4.5). */
  cardIds: string[]
  /** Quantos dos que faltam são vencidos, para revisar (§4.6). */
  dueCount: number
  /** Quantos dos que faltam são novos (§4.6). */
  newCount: number
  /** Os cards do baralho revisados hoje, por qualquer caminho (§4.3). */
  reviewedToday: number
  /** Os cards do baralho vistos pela primeira vez hoje: contam no limite de novos (§4.5). */
  newStartedToday: number
}

/**
 * O lote do dia de um baralho (§4.5, que substitui o §4.2 e o §4.3): todos os
 * vencidos, sem teto, do mais atrasado ao mais recente (no mesmo dia, na
 * ordem do baralho), e depois os novos, na ordem do baralho, até o limite de
 * novos menos os cards do baralho vistos pela primeira vez hoje.
 *
 * @param input - Baralho, revisões, hoje e limite de novos.
 * @returns Os cards que faltam, a divisão entre vencidos e novos e o que já foi feito hoje.
 */
export function buildDailyBatch(input: DailyBatchInput): DailyBatch {
  const { deck, reviews, today, perDay } = input
  const inDeck = new Set(deck)
  const reviewedTodayIds = new Set<string>()
  const firstReviewOn = new Map<string, string>()
  for (const review of reviews) {
    if (!inDeck.has(review.flashcardId)) continue
    const day = brasiliaCivilDate(new Date(review.reviewedAt))
    if (day === today) reviewedTodayIds.add(review.flashcardId)
    const first = firstReviewOn.get(review.flashcardId)
    if (first === undefined || day < first) firstReviewOn.set(review.flashcardId, day)
  }
  const newStartedToday = [...firstReviewOn.values()].filter((day) => day === today).length
  const states = buildFlashcardStates(reviews)
  const position = new Map(deck.map((id, index) => [id, index]))
  const unique = [...new Set(deck)]

  const due = unique
    .filter((id) => isFlashcardDue(states.get(id), today))
    .sort((a, b) => {
      const byDay = (states.get(a)?.dueOn ?? '').localeCompare(states.get(b)?.dueOn ?? '')
      return byDay !== 0 ? byDay : (position.get(a) ?? 0) - (position.get(b) ?? 0)
    })
  const room = Math.max(0, perDay - newStartedToday)
  const fresh = unique.filter((id) => !states.has(id)).slice(0, room)

  return {
    cardIds: [...due, ...fresh],
    dueCount: due.length,
    newCount: fresh.length,
    reviewedToday: reviewedTodayIds.size,
    newStartedToday,
  }
}
