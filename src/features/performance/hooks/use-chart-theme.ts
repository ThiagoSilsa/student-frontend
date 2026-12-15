// Theme
import { useTheme } from 'next-themes'

// Components
import { resolveSeriesColor } from '#/shared/components/ui/chart'

// Constants
import {
  CORRECT_COLOR,
  DONUT_CORRECT_COLOR,
  DONUT_WRONG_COLOR,
  WRONG_COLOR,
} from '../constants/performance-chart.constants'

/**
 * As cores dos gráficos no tema em uso: o SVG não enxerga o tema pelo CSS
 * (`shared/components/ui/chart.tsx`).
 *
 * @returns A cor dos acertos e a dos erros, e as da rosca (verde e vermelho, §4.7).
 */
export function useChartTheme() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return {
    correct: resolveSeriesColor(CORRECT_COLOR, isDark),
    wrong: resolveSeriesColor(WRONG_COLOR, isDark),
    donutCorrect: resolveSeriesColor(DONUT_CORRECT_COLOR, isDark),
    donutWrong: resolveSeriesColor(DONUT_WRONG_COLOR, isDark),
  }
}
