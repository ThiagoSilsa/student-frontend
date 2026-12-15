// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { ChartContainer, ChartLegend, ChartTooltipContent } from '#/shared/components/ui/chart'

// Hooks
import { useIsMobile } from '#/shared/hooks/use-mobile'
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { accuracyBarParts } from '../lib/performance.lib'

// Constants
import {
  ACCURACY_AXIS_MAX_CHARS,
  ACCURACY_AXIS_WIDTH,
  ACCURACY_AXIS_WIDTH_MOBILE,
  ACCURACY_LABEL_WIDTH,
  ACCURACY_ROW_HEIGHT,
  ACCURACY_TOOLTIP_MAX_WIDTH_MOBILE,
  CORRECT_ICON_CLASS,
  SEGMENT_GAP,
  WRONG_ICON_CLASS,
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
 * (regras de Desempenho, §4.4 e §4.13): a taxa em verde e o resto em
 * vermelho, com a taxa escrita no fim da barra e a legenda com ícone e
 * texto. O tooltip fica preso ao começo das barras, longe da taxa escrita
 * (§4.14). A tabela abaixo é a alternativa.
 */
export function AccuracyBarChart({ rows }: { rows: readonly SubjectRow[] }) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const isMobile = useIsMobile()
  const axisWidth = isMobile ? ACCURACY_AXIS_WIDTH_MOBILE : ACCURACY_AXIS_WIDTH
  const data = useMemo(
    () =>
      rows.map((row) => {
        const parts = accuracyBarParts(row)
        return {
          ...row,
          ...parts,
          label: parts.accuracy === null ? t('dash') : t('percent', { value: parts.accuracy }),
        }
      }),
    [rows, t],
  )
  const config = useMemo<ChartConfig>(
    () => ({
      percent: { label: t('subjects.donut-correct'), color: colors.correct },
      wrongPercent: { label: t('subjects.donut-wrong'), color: colors.wrong },
    }),
    [t, colors.correct, colors.wrong],
  )

  return (
    <div>
      <ChartContainer
        config={config}
        height={Math.max(120, data.length * ACCURACY_ROW_HEIGHT + 40)}
        role="img"
        aria-label={t('subjects.chart-label')}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: ACCURACY_LABEL_WIDTH, bottom: 0, left: 0 }}
        >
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
            width={axisWidth}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            className="fill-muted-foreground"
            tickFormatter={shortName}
          />
          <Tooltip
            cursor={{ className: 'fill-muted' }}
            isAnimationActive={false}
            // §4.14: preso ao começo das barras, longe da taxa escrita no fim.
            position={{ x: axisWidth + 4 }}
            // No celular, estreito o bastante para acabar antes da coluna da taxa.
            wrapperStyle={isMobile ? { maxWidth: ACCURACY_TOOLTIP_MAX_WIDTH_MOBILE } : undefined}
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
                  formatValue={() => row.label}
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
            stackId="accuracy"
            fill={colors.correct}
            barSize={14}
            isAnimationActive={false}
          />
          <Bar
            dataKey="wrongPercent"
            stackId="accuracy"
            fill={colors.wrong}
            barSize={14}
            radius={[0, 4, 4, 0]}
            // A borda da cor do cartão separa o resto da taxa (§4.13).
            stroke={SEGMENT_GAP.stroke}
            strokeWidth={SEGMENT_GAP.strokeWidth}
            // Sem resto (100%, ou sem resposta), a barra existe para levar a taxa escrita.
            minPointSize={0.01}
            isAnimationActive={false}
          >
            {/* §4.13: a taxa escrita no fim de cada barra, na cor do texto. */}
            <LabelList
              dataKey="label"
              position="right"
              offset={8}
              className="fill-foreground text-[11px] font-medium tabular-nums"
            />
          </Bar>
        </BarChart>
      </ChartContainer>
      <ChartLegend
        items={[
          {
            key: 'correct',
            label: t('subjects.donut-correct'),
            color: colors.correct,
            icon: CircleCheck,
            iconClassName: CORRECT_ICON_CLASS,
          },
          {
            key: 'wrong',
            label: t('subjects.donut-wrong'),
            color: colors.wrong,
            icon: CircleX,
            iconClassName: WRONG_ICON_CLASS,
          },
        ]}
      />
    </div>
  )
}
