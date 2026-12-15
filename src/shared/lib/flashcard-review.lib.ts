// Constants
import { FLASHCARDS_PER_DAY_LIMITS } from '#/shared/constants/student-preferences.constant'

// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaInstant } from './brasilia-week.lib'

// Types
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'

/*
  A revisão espaçada dos flashcards (regras de Flashcards, §3 e §4; ADR 0005,
  decisão 1 e adendo de 2026-12-15): o estado de cada card sai do histórico
  global de revisões, num SM-2 simplificado com quatro botões, e o lote do dia
  junta os vencidos e os novos até o limite. Desde a D43 (§3.9 e §3.10;
  adendo de 2026-12-15 ao ADR 0005), o Errei e o Difícil do card em
  aprendizado voltam em minutos; desde a D50 (§3.12; adendo de 2026-12-16),
  todas as revisões, mesmo as de antes da D43, valem por essa regra.
  É a especificação do cálculo no `student-backend`; o Início e Flashcards
  usam a mesma conta.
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

/** Os minutos do Errei e do Difícil no card em aprendizado (§3.9; D43). */
export const FLASHCARD_LEARNING_STEP_MINUTES = { again: 15, hard: 25 } as const

/** O agendamento de um card: o que a próxima revisão usa (§3.5 e §3.9). */
export type FlashcardSchedule = {
  /** O intervalo atual, em dias; zero enquanto o card volta em minutos (§3.9). */
  intervalDays: number
  /** O fator de facilidade, de 1,3 para cima. */
  ease: number
  /** Os acertos seguidos desde o último Errei; zero é o card em aprendizado (§3.9). */
  streak: number
  /** Os minutos até o card voltar, quando a última resposta foi um passo em minutos (§3.9). */
  stepMinutes: number | null
}

/** O estado de um card já revisado. */
export type FlashcardState = FlashcardSchedule & {
  /** O instante da última revisão, em ISO. */
  lastReviewedAt: string
  /** O dia de Brasília da última revisão, `AAAA-MM-DD`. */
  lastReviewedOn: string
  /** O instante em que o card vence (§3.6 e §3.10), em ISO. */
  dueAt: string
  /** O dia de Brasília em que o card vence (§3.6 e §3.10). */
  dueOn: string
}

/** Quando o card volta: em minutos ou em dias (§5.6 e §5.10). */
export type FlashcardInterval = { unit: 'minutes' | 'days'; value: number }

/** Quando o card volta, para cada botão (§5.6 e §5.10). */
export type NextIntervals = Record<FlashcardGrade, FlashcardInterval>

/** A situação do card para o aluno (§3.7). */
export type FlashcardStatus = 'new' | 'learning' | 'mastered'

/** O intervalo inteiro, até o máximo (§3.5). */
function capInterval(value: number): number {
  return Math.min(FLASHCARD_MAX_INTERVAL_DAYS, Math.round(value))
}

/** O fator com duas casas, sem o resto da conta em ponto flutuante. */
function roundEase(ease: number): number {
  return Math.round(ease * 100) / 100
}

/**
 * Se o card está em aprendizado (§3.9): novo, ou com zero acertos seguidos
 * (depois de um Errei, ou de um Difícil em aprendizado).
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @returns Se o card está em aprendizado.
 */
export function isLearning(schedule: FlashcardSchedule | undefined): boolean {
  return !schedule || schedule.streak === 0
}

/**
 * Os dias até o card voltar, para cada botão, na parte em dias do SM-2
 * (§3.5): fixos no card novo e no que recomeçou; senão, a partir do
 * intervalo e do fator atuais, cada botão ao menos um dia depois do anterior,
 * até o teto de 365 dias, onde eles podem empatar.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @returns Os dias de cada botão.
 */
export function nextIntervalDays(
  schedule: FlashcardSchedule | undefined,
): Record<FlashcardGrade, number> {
  if (isLearning(schedule) || !schedule) return { ...FLASHCARD_FIRST_INTERVAL_DAYS }
  const { intervalDays: interval, ease } = schedule
  const hard = capInterval(Math.max(interval + 1, interval * HARD_FACTOR))
  const good = capInterval(Math.max(hard + 1, interval * ease))
  const easy = capInterval(Math.max(good + 1, interval * ease * EASY_BONUS))
  return { again: FLASHCARD_FIRST_INTERVAL_DAYS.again, hard, good, easy }
}

/** Um intervalo em dias. */
function days(value: number): FlashcardInterval {
  return { unit: 'days', value }
}

/** Um intervalo em minutos. */
function minutes(value: number): FlashcardInterval {
  return { unit: 'minutes', value }
}

/**
 * Quando o card volta, para cada botão (§3.9, que muda o §3.5): Errei sempre
 * em 15 minutos; no card em aprendizado, Difícil em 25 minutos, Bom em 3 dias
 * e Fácil em 5; no card em revisão, Difícil, Bom e Fácil pelo SM-2 em dias.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @returns O intervalo de cada botão.
 */
export function nextIntervals(schedule: FlashcardSchedule | undefined): NextIntervals {
  const inDays = nextIntervalDays(schedule)
  return {
    again: minutes(FLASHCARD_LEARNING_STEP_MINUTES.again),
    hard: isLearning(schedule) ? minutes(FLASHCARD_LEARNING_STEP_MINUTES.hard) : days(inDays.hard),
    good: days(inDays.good),
    easy: days(inDays.easy),
  }
}

/**
 * O agendamento depois de um botão, só em dias (§3.5): o intervalo do botão,
 * o fator ajustado (nunca abaixo de 1,3) e os acertos seguidos (Errei zera).
 * Era a regra das revisões de antes da D43 (§3.11); desde a D50 (§3.12) é só
 * a parte em dias de `applyGrade`.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @param grade - O botão.
 * @returns O agendamento novo.
 */
export function applyDayGrade(
  schedule: FlashcardSchedule | undefined,
  grade: FlashcardGrade,
): FlashcardSchedule {
  const ease = schedule?.ease ?? FLASHCARD_START_EASE
  return {
    intervalDays: nextIntervalDays(schedule)[grade],
    ease: Math.max(FLASHCARD_MIN_EASE, roundEase(ease + EASE_CHANGE[grade])),
    streak: grade === 'again' ? 0 : (schedule?.streak ?? 0) + 1,
    stepMinutes: null,
  }
}

/**
 * O agendamento depois de um botão (§3.9; D43). No card em aprendizado,
 * Errei e Difícil fazem o card voltar em 15 e 25 minutos, sem mudar o fator
 * e sem sair do aprendizado; Bom e Fácil o levam a 3 e 5 dias, com o fator
 * do §3.5 (Bom igual, Fácil +0,15). No card em revisão, Errei faz o card
 * voltar em 15 minutos, tira 0,20 do fator e o põe em aprendizado; Difícil,
 * Bom e Fácil seguem o §3.5.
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
  const learning = isLearning(schedule)
  if (grade === 'again' || (grade === 'hard' && learning)) {
    return {
      intervalDays: 0,
      // §3.9: só o Errei do card em revisão muda o fator (premissa L8).
      ease: learning ? ease : Math.max(FLASHCARD_MIN_EASE, roundEase(ease + EASE_CHANGE.again)),
      streak: 0,
      stepMinutes: FLASHCARD_LEARNING_STEP_MINUTES[grade],
    }
  }
  return applyDayGrade(schedule, grade)
}

/**
 * O agendamento depois de uma revisão gravada antes dos quatro botões (§3.8
 * e §3.12): "não sabia" vale o Errei da regra nova (o card volta em 15
 * minutos e fica em aprendizado), sem mexer no fator; "sabia" leva ao
 * intervalo da caixa seguinte da regra antiga (o primeiro maior que o atual,
 * até 30 dias).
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
  if (!knew) {
    // §3.12 (D50): o Errei da regra nova, sem mexer no fator (premissa).
    return { intervalDays: 0, ease, streak: 0, stepMinutes: FLASHCARD_LEARNING_STEP_MINUTES.again }
  }
  const current = schedule?.intervalDays ?? 0
  const next =
    LEGACY_BOX_INTERVAL_DAYS.find((box) => box > current) ??
    LEGACY_BOX_INTERVAL_DAYS[LEGACY_BOX_INTERVAL_DAYS.length - 1]
  return { intervalDays: next, ease, streak: (schedule?.streak ?? 0) + 1, stepMinutes: null }
}

/**
 * O agendamento depois de uma revisão do histórico (§3.12; D50): com botão,
 * sempre a regra dos passos em minutos (§3.9), tenha sido feita antes ou
 * depois da D43; sem botão, a conversão das revisões de antes dos quatro
 * botões (§3.8). O `learningSteps` da revisão continua no registro, mas não
 * muda mais a conta. Determinístico: a mesma sequência dá o mesmo estado.
 *
 * @param schedule - O agendamento atual, ou `undefined` para o card novo.
 * @param review - A revisão.
 * @returns O agendamento novo.
 */
export function applyReview(
  schedule: FlashcardSchedule | undefined,
  review: Pick<FlashcardReview, 'grade' | 'knew'>,
): FlashcardSchedule {
  if (!review.grade) return applyLegacyReview(schedule, review.knew)
  return applyGrade(schedule, review.grade)
}

/**
 * O instante e o dia em que o card vence (§3.6 e §3.10): a revisão mais os
 * minutos do passo, ou 0h de Brasília do dia da revisão mais o intervalo.
 *
 * @param schedule - O agendamento depois da revisão.
 * @param reviewedAt - O instante da revisão, em ISO.
 * @returns O instante (ISO) e o dia (`AAAA-MM-DD`) em que o card vence.
 */
export function dueOf(
  schedule: FlashcardSchedule,
  reviewedAt: string,
): { dueAt: string; dueOn: string } {
  if (schedule.stepMinutes !== null) {
    const due = new Date(Date.parse(reviewedAt) + schedule.stepMinutes * 60_000)
    return { dueAt: due.toISOString(), dueOn: brasiliaCivilDate(due) }
  }
  const dueOn = addCivilDays(brasiliaCivilDate(new Date(reviewedAt)), schedule.intervalDays)
  return { dueAt: brasiliaInstant(dueOn, 0).toISOString(), dueOn }
}

/**
 * O estado de cada card revisado, a partir do histórico, na ordem do tempo
 * (§3.5, §3.6, §3.8, §3.9, §3.10 e §3.12). O card que não aparece é novo.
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
    const schedule = applyReview(states.get(review.flashcardId), review)
    states.set(review.flashcardId, {
      ...schedule,
      lastReviewedAt: review.reviewedAt,
      lastReviewedOn: brasiliaCivilDate(new Date(review.reviewedAt)),
      ...dueOf(schedule, review.reviewedAt),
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
 * Se o card está vencido num instante (§3.6 e §3.10): o card que volta em
 * dias vence às 0h de Brasília do dia; o que volta em minutos, na hora.
 *
 * @param state - O estado, ou `undefined` para o card novo (que não vence).
 * @param now - O instante.
 * @returns Se o card já venceu.
 */
export function isFlashcardDue(state: FlashcardState | undefined, now: Date): boolean {
  return state !== undefined && Date.parse(state.dueAt) <= now.getTime()
}

/**
 * Se o card volta em minutos e ainda não venceu (§4.7).
 *
 * @param state - O estado, ou `undefined` para o card novo.
 * @param now - O instante.
 * @returns Se o card ainda vai voltar.
 */
export function isFlashcardReturning(state: FlashcardState | undefined, now: Date): boolean {
  return state !== undefined && state.stepMinutes !== null && !isFlashcardDue(state, now)
}

/** O que o lote do dia precisa. */
export type DailyBatchInput = {
  /** Os ids dos cards do baralho do curso, na ordem do baralho. */
  deck: readonly string[]
  /** As revisões do aluno (globais). */
  reviews: readonly FlashcardReview[]
  /** O instante: o dia de Brasília dele é hoje, e o card em minutos vence nele (§3.10). */
  now: Date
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
  /** Os cards do baralho que voltam em minutos e ainda não venceram (§4.7). */
  returningCount: number
  /** O instante em que o próximo deles vence, ou `null` (§4.7). */
  nextReturnAt: string | null
}

/**
 * O lote do dia de um baralho (§4.5, que substitui o §4.2 e o §4.3; §4.7):
 * todos os vencidos no instante (também os que voltaram em minutos), sem teto, do mais atrasado ao mais recente (no mesmo dia, na
 * ordem do baralho), e depois os novos, na ordem do baralho, até o limite de
 * novos menos os cards do baralho vistos pela primeira vez hoje.
 *
 * @param input - Baralho, revisões, instante e limite de novos.
 * @returns Os cards que faltam, a divisão entre vencidos e novos e o que já foi feito hoje.
 */
export function buildDailyBatch(input: DailyBatchInput): DailyBatch {
  const { deck, reviews, now, perDay } = input
  const today = brasiliaCivilDate(now)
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
    .filter((id) => isFlashcardDue(states.get(id), now))
    .sort((a, b) => {
      const byDay = (states.get(a)?.dueOn ?? '').localeCompare(states.get(b)?.dueOn ?? '')
      return byDay !== 0 ? byDay : (position.get(a) ?? 0) - (position.get(b) ?? 0)
    })
  const room = Math.max(0, perDay - newStartedToday)
  const fresh = unique.filter((id) => !states.has(id)).slice(0, room)

  // §4.7: os que voltam em minutos e ainda não venceram.
  const returning = unique
    .map((id) => states.get(id))
    .filter((state): state is FlashcardState => isFlashcardReturning(state, now))
    .map((state) => state.dueAt)
    .sort()

  return {
    cardIds: [...due, ...fresh],
    dueCount: due.length,
    newCount: fresh.length,
    reviewedToday: reviewedTodayIds.size,
    newStartedToday,
    returningCount: returning.length,
    nextReturnAt: returning[0] ?? null,
  }
}
