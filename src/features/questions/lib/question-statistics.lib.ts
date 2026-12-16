// Types
import type { QuestionStatistics } from '#/shared/types/community.types'

/** Uma alternativa na estatística (regras de Questões, §7). */
export type AlternativeShare = {
  index: number
  count: number
  /** A parte das respostas, de 0 a 100, arredondada. */
  percent: number
  correct: boolean
}

/** A estatística como a aba mostra. */
export type StatisticsView = {
  total: number
  /** A taxa de acerto, de 0 a 100, arredondada; `null` sem resposta. */
  accuracy: number | null
  alternatives: AlternativeShare[]
}

/** A parte de um total, de 0 a 100, arredondada. */
function percentOf(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0
}

/**
 * A estatística da questão para a aba (§7): o total, a taxa de acerto e a
 * parte de cada alternativa.
 *
 * @param stats - A estatística da questão.
 * @param correctIndex - A alternativa certa.
 * @param alternativeCount - Quantas alternativas a questão tem.
 * @returns A estatística para a tela.
 */
export function buildStatisticsView(
  stats: QuestionStatistics,
  correctIndex: number,
  alternativeCount: number,
): StatisticsView {
  const total = stats.totalAnswers
  return {
    total,
    accuracy: total > 0 ? percentOf(stats.choiceCounts[correctIndex] ?? 0, total) : null,
    alternatives: Array.from({ length: alternativeCount }, (_, index) => {
      const count = stats.choiceCounts[index] ?? 0
      return { index, count, percent: percentOf(count, total), correct: index === correctIndex }
    }),
  }
}
