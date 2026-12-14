/*
  A sessão de estudo de flashcards (regras de Flashcards, §5): a fila é a do
  começo, o card vira, e cada "sabia" ou "não sabia" passa ao próximo. Funções
  puras, sobre o estado que a página guarda.
*/

/** Uma resposta dada na sessão. */
export type SessionAnswer = { cardId: string; knew: boolean }

/** Onde a sessão está. */
export type SessionProgress = {
  /** O card na tela, a partir de 0; igual ao total quando a sessão acabou. */
  index: number
  /** Se o verso está à vista (§5.2). */
  flipped: boolean
  answers: SessionAnswer[]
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
 * Grava a resposta ao card e passa ao próximo, com a frente à vista (§5.3).
 *
 * @param progress - Onde a sessão está.
 * @param answer - O card e se o aluno sabia.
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
 * O resumo da sessão (§5.5): quantos o aluno sabia e os que não sabia, na
 * ordem da fila e sem repetir.
 *
 * @param answers - As respostas da sessão.
 * @returns A contagem e os cards para rever.
 */
export function summarizeSession(answers: readonly SessionAnswer[]): {
  knew: number
  missedIds: string[]
} {
  return {
    knew: answers.filter((answer) => answer.knew).length,
    missedIds: [...new Set(answers.filter((answer) => !answer.knew).map((a) => a.cardId))],
  }
}
