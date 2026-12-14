// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

// Components
import { ChartContainer, ChartTooltipContent } from '#/shared/components/ui/chart'

// Hooks
import { useIsMobile } from '#/shared/hooks/use-mobile'
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { accuracyPercent } from '../lib/performance.lib'

// Constants
import {
  ACCURACY_AXIS_MAX_CHARS,
  ACCURACY_AXIS_WIDTH,
  ACCURACY_AXIS_WIDTH_MOBILE,
  ACCURACY_ROW_HEIGHT,
} from '../constants/performance-chart.constants'

// Types
import type { ChartConfig } from '#/shared/components/ui/chart'
import type { SubjectRow } from '../lib/performance.lib'

/** As marcas do eixo da taxa: uma escala só, de 0% a 100% (§4.4). */
const PERCENT_TICKS = [0, 25, 50, 75, 100]

const AXIS_TICK = { fontSize: 11 }

/** O nome no eixo, cortado; o inteiro fica no tooltip e na tabela. */
function shortName(name: string): string {
  return name.length > ACCURACY_AXIS_MAX_CHARS
    ? `${name.slice(0, ACCURACY_AXIS_MAX_CHARS - 1).trimEnd()}…`
    : name
}

/**
 * A taxa de acerto de cada linha em barras horizontais, de 0% a 100%
 * (regras de Desempenho, §4.4). A tabela ao lado é a alternativa.
 */
export function AccuracyBarChart({ rows }: { rows: readonly SubjectRow[] }) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const isMobile = useIsMobile()
  const data = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        percent: accuracyPercent(row.correct, row.answered) ?? 0,
      })),
    [rows],
  )
  const config = useMemo<ChartConfig>(
    () => ({ percent: { label: t('subjects.column-accuracy'), color: colors.correct } }),
    [t, colors.correct],
  )

  return (
    <ChartContainer
      config={config}
      height={Math.max(120, data.length * ACCURACY_ROW_HEIGHT + 40)}
      role="img"
      aria-label={t('subjects.chart-label')}
    >
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          type="number"
          domain={[0, 100]}
          ticks={PERCENT_TICKS}
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK}
          className="fill-muted-foreground"
          tickFormatter={(value: number) => t('percent', { value })}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={isMobile ? ACCURACY_AXIS_WIDTH_MOBILE : ACCURACY_AXIS_WIDTH}
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK}
          className="fill-muted-foreground"
          tickFormatter={shortName}
        />
        <Tooltip
          cursor={{ className: 'fill-muted' }}
          isAnimationActive={false}
          content={({ active, payload }) => {
            const row = active
              ? (payload?.[0]?.payload as (typeof data)[number] | undefined)
              : undefined
            if (!row) return null
            return (
              <ChartTooltipContent
                label={row.name}
                items={[
                  {
                    dataKey: t('subjects.column-accuracy'),
                    value: row.percent,
                    color: colors.correct,
                  },
                ]}
                formatValue={(value) => t('percent', { value })}
                footer={
                  <span className="text-muted-foreground">
                    {t('subjects.tooltip', { correct: row.correct, answered: row.answered })}
                  </span>
                }
              />
            )
          }}
        />
        <Bar
          dataKey="percent"
          fill={colors.correct}
          barSize={14}
          radius={[0, 4, 4, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  )
}
