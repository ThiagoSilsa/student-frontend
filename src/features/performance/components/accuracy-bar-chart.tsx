// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'

// Icons
import { CircleCheck } from 'lucide-react'

// Components
import { ChartContainer, ChartLegend, ChartTooltipContent } from '#/shared/components/ui/chart'
import { AccuracyAxisTick } from './accuracy-axis-tick'

// Hooks
import { useIsMobile } from '#/shared/hooks/use-mobile'
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { accuracyChartRows } from '../lib/accuracy-chart.lib'
import { accuracyBarParts } from '../lib/performance.lib'

// Constants
import {
  ACCURACY_AXIS_LINE_CHARS,
  ACCURACY_AXIS_LINE_CHARS_MOBILE,
  ACCURACY_AXIS_WIDTH,
  ACCURACY_AXIS_WIDTH_MOBILE,
  ACCURACY_LABEL_WIDTH,
  ACCURACY_ROW_HEIGHT,
  ACCURACY_TOOLTIP_MAX_WIDTH_MOBILE,
  ACCURACY_TRACK_FILL,
  CORRECT_ICON_CLASS,
} from '../constants/performance-chart.constants'

// Types
import type { ChartConfig } from '#/shared/components/ui/chart'
import type { SubjectRow } from '../lib/performance.lib'

/** As marcas do eixo da taxa: uma escala só, de 0% a 100% (§4.4). */
const PERCENT_TICKS = [0, 25, 50, 75, 100]

const AXIS_TICK = { fontSize: 11 }

/** A parte transparente até 100%, que só leva a taxa escrita ao fim da linha (§4.16). */
const REST_FILL = 'transparent'

/**
 * A taxa de acerto de cada linha em barras horizontais, de 0% a 100%
 * (regras de Desempenho, §4.4 e §4.16; D61): só a taxa, em verde, sobre um
 * trilho neutro, com a taxa escrita no fim, da maior para a menor, e os nomes
 * do eixo em até duas linhas. O tooltip fica preso ao começo das barras,
 * longe da taxa escrita (§4.14). A tabela abaixo é a alternativa. Com curso,
 * a barra "Fora do edital" (`trailing`) fica no fim, fora da ordem (§4.18).
 */
export function AccuracyBarChart({
  rows,
  trailing = null,
}: {
  rows: readonly SubjectRow[]
  trailing?: SubjectRow | null
}) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const isMobile = useIsMobile()
  const axisWidth = isMobile ? ACCURACY_AXIS_WIDTH_MOBILE : ACCURACY_AXIS_WIDTH
  const lineChars = isMobile ? ACCURACY_AXIS_LINE_CHARS_MOBILE : ACCURACY_AXIS_LINE_CHARS
  const data = useMemo(
    () =>
      accuracyChartRows(rows, trailing).map((row) => {
        const parts = accuracyBarParts(row)
        return {
          ...row,
          ...parts,
          rest: 100 - parts.percent,
          label: parts.accuracy === null ? t('dash') : t('percent', { value: parts.accuracy }),
        }
      }),
    [rows, trailing, t],
  )
  const config = useMemo<ChartConfig>(
    () => ({
      percent: { label: t('subjects.donut-correct'), color: colors.correct },
    }),
    [t, colors.correct],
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
            tick={<AccuracyAxisTick lineChars={lineChars} />}
          />
          <Tooltip
            // Um tom diferente do trilho, para o trilho não sumir na linha sob o mouse (§4.16).
            cursor={{ className: 'fill-primary/5' }}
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
            radius={[0, 4, 4, 0]}
            // §4.16: o trilho de 0% a 100%, neutro, sob a taxa.
            background={{ fill: ACCURACY_TRACK_FILL, radius: 4 }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="rest"
            stackId="accuracy"
            fill={REST_FILL}
            barSize={14}
            // Com 100%, a parte existe para levar a taxa escrita.
            minPointSize={0.01}
            isAnimationActive={false}
          >
            {/* §4.16: a taxa escrita no fim de cada linha, na cor do texto. */}
            <LabelList
              dataKey="label"
              position="right"
              offset={8}
              className="fill-foreground text-[11px] font-medium tabular-nums"
            />
          </Bar>
        </BarChart>
      </ChartContainer>
      {/* §4.16: só os acertos têm cor; o trilho não é uma série. */}
      <ChartLegend
        items={[
          {
            key: 'correct',
            label: t('subjects.donut-correct'),
            color: colors.correct,
            icon: CircleCheck,
            iconClassName: CORRECT_ICON_CLASS,
          },
        ]}
      />
    </div>
  )
}
