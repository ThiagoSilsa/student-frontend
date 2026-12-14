// Types
import type { QuestionAnswer } from '#/shared/types/student-activity.types'

/** O topo do histórico (regras de Questões, §8): quantas respostas e quantas certas. */
export type HistorySummary = {
  total: number
  correct: number
}

/**
 * Conta as respostas e as certas do histórico da questão (§8).
 *
 * @param answers - As respostas do aluno à questão.
 * @returns O total e as certas.
 */
export function summarizeHistory(answers: readonly QuestionAnswer[]): HistorySummary {
  return { total: answers.length, correct: answers.filter((answer) => answer.correct).length }
}
