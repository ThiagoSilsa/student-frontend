// Hooks
import { useAnswerChartColors } from '#/shared/hooks/use-answer-chart-colors'

/**
 * As cores dos gráficos no tema em uso: o verde dos acertos e o vermelho dos
 * erros (regras de Desempenho, §4.13), as mesmas do Início, em `shared`.
 *
 * @returns As cores resolvidas no tema.
 */
export function useChartTheme() {
  return useAnswerChartColors()
}
