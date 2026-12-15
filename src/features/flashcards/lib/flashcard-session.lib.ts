// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'

/*
  A sessão de estudo de flashcards (regras de Flashcards, §5): a fila é a do
  começo, o card vira, e cada um dos quatro botões passa ao próximo. Desde a
  D43, o card que volta em minutos espera fora da fila e entra nela quando
  vence (§5.9). Funções puras, sobre o estado que a página guarda.
*/

/** Uma resposta dada na sessão: o card e o botão (§5.6). */
export type SessionAnswer = { cardId: string; grade: FlashcardGrade }

/** Um card que volta em minutos e ainda não voltou à fila (§5.9). */
export type ReturningCard = { cardId: string; dueAt: string }

/** Onde a sessão está. */
export type SessionProgress = {
  /** Os ids da fila, na ordem; cresce quando um card volta (§5.9). */
  queue: string[]
  /** O card na tela, a partir de 0; igual ao tamanho da fila quando ela acabou. */
  index: number
  /** Se o verso está à vista (§5.2). */
  flipped: boolean
  answers: SessionAnswer[]
  /** Os cards que voltam em minutos, ainda fora da fila (§5.9). */
  returning: ReturningCard[]
}

/** O resumo da sessão (§5.8). */
export type SessionSummary = {
  /** Quantas respostas teve cada botão, também as dos cards que voltaram (§5.9). */
  counts: Record<FlashcardGrade, number>
  /** Os cards com Errei, na ordem da fila e sem repetir. */
  missedIds: string[]
}

/**
 * O começo de uma sessão, com a fila do momento (§5.1).
 *
 * @param cardIds - Os cards da fila, na ordem.
 * @returns A sessão no primeiro card, de frente.
 */
export function startSession(cardIds: readonly string[]): SessionProgress {
  return { queue: [...cardIds], index: 0, flipped: false, answers: [], returning: [] }
}

/**
 * Vira o card (§5.2). Virado, fica virado.
 *
 * @param progress - Onde a sessão está.
 * @returns O mesmo card, com o verso à vista.
 */
export function flipCard(progress: SessionProgress): SessionProgress {
  return progress.flipped ? progress : { ...progress, flipped: true }
}

/**
 * Põe na fila os cards que já venceram (§5.9): logo depois do card respondido,
 * na ordem em que vencem, antes do resto da fila. Só se chama entre um card e
 * outro (ao responder, ou na espera do fim da fila), para não trocar o card
 * que está na tela.
 *
 * @param progress - Onde a sessão está, sem card na tela.
 * @param now - O instante.
 * @returns A sessão com os cards vencidos na fila.
 */
export function releaseDueCards(progress: SessionProgress, now: Date): SessionProgress {
  const due = progress.returning
    .filter((card) => Date.parse(card.dueAt) <= now.getTime())
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
  if (due.length === 0) return progress
  const queue = [...progress.queue]
  queue.splice(progress.index, 0, ...due.map((card) => card.cardId))
  return {
    ...progress,
    queue,
    returning: progress.returning.filter((card) => !due.includes(card)),
  }
}

/**
 * Grava a resposta ao card e passa ao próximo, com a frente à vista (§5.6).
 * O card que volta em minutos espera fora da fila (§5.9), e os que já
 * venceram entram antes do próximo.
 *
 * @param progress - Onde a sessão está.
 * @param answer - O card e o botão.
 * @param returnAt - Quando o card volta, se volta em minutos; senão, `null`.
 * @param now - O instante da resposta.
 * @returns O próximo card.
 */
export function answerCard(
  progress: SessionProgress,
  answer: SessionAnswer,
  returnAt: string | null,
  now: Date,
): SessionProgress {
  return releaseDueCards(
    {
      ...progress,
      index: progress.index + 1,
      flipped: false,
      answers: [...progress.answers, answer],
      returning:
        returnAt === null
          ? progress.returning
          : [...progress.returning, { cardId: answer.cardId, dueAt: returnAt }],
    },
    now,
  )
}

/**
 * Se a fila acabou e ainda há card para voltar: a sessão espera (§5.9).
 *
 * @param progress - Onde a sessão está.
 * @returns Se a sessão espera um card voltar.
 */
export function isSessionWaiting(progress: SessionProgress): boolean {
  return progress.index >= progress.queue.length && progress.returning.length > 0
}

/**
 * Se a sessão acabou: a fila acabou e nenhum card vai voltar (§5.5 e §5.9).
 *
 * @param progress - Onde a sessão está.
 * @returns Se acabou.
 */
export function isSessionFinished(progress: SessionProgress): boolean {
  return progress.index >= progress.queue.length && progress.returning.length === 0
}

/**
 * Quando o próximo card volta (§5.9).
 *
 * @param progress - Onde a sessão está.
 * @returns O instante, em ISO, ou `null` sem card para voltar.
 */
export function nextReturnAt(progress: SessionProgress): string | null {
  return progress.returning.reduce<string | null>(
    (first, card) => (first === null || card.dueAt < first ? card.dueAt : first),
    null,
  )
}

/**
 * Os cards que ainda vão voltar, para o aviso abaixo da barra (§5.9): os que
 * já venceram entram depois do card atual e saem do aviso.
 *
 * @param progress - Onde a sessão está.
 * @param nowMs - O instante, em milissegundos.
 * @returns Quantos ainda voltam e quando volta o próximo.
 */
export function upcomingReturns(
  progress: SessionProgress,
  nowMs: number,
): { count: number; nextAt: string | null } {
  const upcoming = progress.returning.filter((card) => Date.parse(card.dueAt) > nowMs)
  return { count: upcoming.length, nextAt: nextReturnAt({ ...progress, returning: upcoming }) }
}

/**
 * "Encerrar agora" (§5.9): a sessão deixa de esperar e vai ao resultado; os
 * cards que voltam aparecem no lote do dia quando vencerem (§4.7).
 *
 * @param progress - Onde a sessão está.
 * @returns A sessão acabada, com a fila no fim.
 */
export function stopWaiting(progress: SessionProgress): SessionProgress {
  return { ...progress, index: progress.queue.length, flipped: false, returning: [] }
}

/**
 * O resumo da sessão (§5.8): quantas respostas tiveram cada botão e os
 * errados, na ordem da fila e sem repetir.
 *
 * @param answers - As respostas da sessão.
 * @returns A contagem por botão e os cards para rever.
 */
export function summarizeSession(answers: readonly SessionAnswer[]): SessionSummary {
  const counts: Record<FlashcardGrade, number> = { again: 0, hard: 0, good: 0, easy: 0 }
  for (const answer of answers) counts[answer.grade] += 1
  return {
    counts,
    missedIds: [
      ...new Set(answers.filter((answer) => answer.grade === 'again').map((a) => a.cardId)),
    ],
  }
}
