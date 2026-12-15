// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'

/*
  A sessão de estudo de flashcards (regras de Flashcards, §5): a fila é a do
  começo, o card vira, e cada um dos quatro botões passa ao próximo. Funções
  puras, sobre o estado que a página guarda.
*/

/** Uma resposta dada na sessão: o card e o botão (§5.6). */
export type SessionAnswer = { cardId: string; grade: FlashcardGrade }

/** Onde a sessão está. */
export type SessionProgress = {
  /** O card na tela, a partir de 0; igual ao total quando a sessão acabou. */
  index: number
  /** Se o verso está à vista (§5.2). */
  flipped: boolean
  answers: SessionAnswer[]
}

/** O resumo da sessão (§5.8). */
export type SessionSummary = {
  /** Quantos cards tiveram cada botão. */
  counts: Record<FlashcardGrade, number>
  /** Os cards com Errei, na ordem da fila e sem repetir. */
  missedIds: string[]
}

/** O começo de uma sessão. */
export const SESSION_START: SessionProgress = { index: 0, flipped: false, answers: [] }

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
 * Grava a resposta ao card e passa ao próximo, com a frente à vista (§5.6).
 *
 * @param progress - Onde a sessão está.
 * @param answer - O card e o botão.
 * @returns O próximo card.
 */
export function answerCard(progress: SessionProgress, answer: SessionAnswer): SessionProgress {
  return { index: progress.index + 1, flipped: false, answers: [...progress.answers, answer] }
}

/**
 * Se a sessão acabou: não há mais card na fila.
 *
 * @param progress - Onde a sessão está.
 * @param total - O tamanho da fila.
 * @returns Se acabou.
 */
export function isSessionFinished(progress: SessionProgress, total: number): boolean {
  return progress.index >= total
}

/**
 * O resumo da sessão (§5.8): quantos cards tiveram cada botão e os errados,
 * na ordem da fila e sem repetir.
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
