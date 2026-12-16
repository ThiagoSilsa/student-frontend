// Theme
import { useTheme } from 'next-themes'

// Components
import { resolveSeriesColor } from '#/shared/components/ui/chart'

// Constants
import { CORRECT_COLOR, WRONG_COLOR } from '#/shared/constants/answer-colors.constant'

/**
 * As cores de acertos e erros no tema em uso: o SVG não enxerga o tema pelo
 * CSS (`shared/components/ui/chart.tsx`).
 *
 * @returns O verde dos acertos e o vermelho dos erros (regras de Desempenho, §4.13).
 */
export function useAnswerChartColors() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return {
    correct: resolveSeriesColor(CORRECT_COLOR, isDark),
    wrong: resolveSeriesColor(WRONG_COLOR, isDark),
  }
}
