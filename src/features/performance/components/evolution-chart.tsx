// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { ChartContainer, ChartLegend, ChartTooltipContent } from '#/shared/components/ui/chart'

// Hooks
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { accuracyPercent } from '../lib/performance.lib'

// Constants
import {
  CORRECT_ICON_CLASS,
  EVOLUTION_CHART_HEIGHT,
  SEGMENT_GAP,
  WRONG_ICON_CLASS,
} from '../constants/performance-chart.constants'

// Types
import type { ChartConfig } from '#/shared/components/ui/chart'
import type { EvolutionPeriod, PerformancePeriod } from '../types/performance.types'

const AXIS_TICK = { fontSize: 11 }

/** De quantos em quantos dias o eixo escreve a data; as semanas aparecem todas. */
const DAY_TICK_EVERY = 7

type EvolutionChartProps = {
  series: readonly PerformancePeriod[]
  period: EvolutionPeriod
  /** O rótulo de cada período: a data, "Hoje" ou "Semana de …". */
  labelOf: (start: string) => string
  /** A data curta do eixo. */
  tickOf: (start: string) => string
}

/**
 * Acertos e erros por período, em barras empilhadas numa escala só: o número
 * de respostas (regras de Desempenho, §5.2), acertos em verde e erros em
 * vermelho, separados por uma borda da cor do cartão (§4.13). A taxa vai no
 * tooltip, que fica no alto do gráfico, e na tabela; a legenda tem ícone e
 * texto.
 */
export function EvolutionChart({ series, period, labelOf, tickOf }: EvolutionChartProps) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const data = useMemo(
    () => series.map((point) => ({ ...point, wrong: point.answered - point.correct })),
    [series],
  )
  const config = useMemo<ChartConfig>(
    () => ({
      correct: { label: t('evolution.correct'), color: colors.correct },
      wrong: { label: t('evolution.wrong'), color: colors.wrong },
    }),
    [t, colors.correct, colors.wrong],
  )
  // Por dia, a data a cada 7 dias contando de hoje para trás, e hoje sempre.
  const labelled = new Set(
    period === 'week'
      ? data.map((point) => point.start)
      : data
          .filter((_, index) => (data.length - 1 - index) % DAY_TICK_EVERY === 0)
          .map((point) => point.start),
  )

  return (
    <div>
      <ChartContainer
        config={config}
        height={EVOLUTION_CHART_HEIGHT}
        role="img"
        aria-label={t('evolution.chart-label')}
      >
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          barCategoryGap="20%"
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
          <XAxis
            dataKey="start"
            interval={0}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            className="fill-muted-foreground"
            tickFormatter={(start: string) => (labelled.has(start) ? tickOf(start) : '')}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            className="fill-muted-foreground"
          />
          <Tooltip
            cursor={{ className: 'fill-muted' }}
            isAnimationActive={false}
            // §4.14: no alto do gráfico, acompanhando o período, sem cobrir o eixo.
            position={{ y: 0 }}
            content={({ active, payload }) => {
              const point = active
                ? (payload?.[0]?.payload as (typeof data)[number] | undefined)
                : undefined
              if (!point) return null
              const percent = accuracyPercent(point.correct, point.answered)
              return (
                <ChartTooltipContent
                  label={labelOf(point.start)}
                  items={[
                    {
                      dataKey: t('evolution.correct'),
                      value: point.correct,
                      color: colors.correct,
                    },
                    { dataKey: t('evolution.wrong'), value: point.wrong, color: colors.wrong },
                  ]}
                  footer={
                    <span className="text-muted-foreground">
                      {t('evolution.accuracy', {
                        value: percent === null ? t('dash') : t('percent', { value: percent }),
                      })}
                    </span>
                  }
                />
              )
            }}
          />
          <Bar
            dataKey="correct"
            stackId="answers"
            fill={colors.correct}
            isAnimationActive={false}
          />
          <Bar
            dataKey="wrong"
            stackId="answers"
            fill={colors.wrong}
            // A borda da cor do cartão separa os erros dos acertos (§4.13).
            stroke={SEGMENT_GAP.stroke}
            strokeWidth={SEGMENT_GAP.strokeWidth}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartContainer>
      <ChartLegend
        items={[
          {
            key: 'correct',
            label: t('evolution.correct'),
            color: colors.correct,
            icon: CircleCheck,
            iconClassName: CORRECT_ICON_CLASS,
          },
          {
            key: 'wrong',
            label: t('evolution.wrong'),
            color: colors.wrong,
            icon: CircleX,
            iconClassName: WRONG_ICON_CLASS,
          },
        ]}
      />
    </div>
  )
}
