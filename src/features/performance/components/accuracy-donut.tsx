// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Cell, Pie, PieChart, Tooltip } from 'recharts'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { ChartContainer, ChartTooltipContent } from '#/shared/components/ui/chart'

// Hooks
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { donutParts } from '../lib/performance.lib'

// Constants
import { DONUT_SIZE } from '../constants/performance-chart.constants'

// Types
import type { ChartConfig } from '#/shared/components/ui/chart'
import type { AccuracyDonutProps } from '../types/performance-components.types'

/**
 * A rosca de acertos e erros do período (regras de Desempenho, §4.7): verde e
 * vermelho, a taxa no centro e, ao lado, a legenda com ícone, número e texto,
 * que é também a alternativa ao gráfico. Só aparece com resposta no período.
 */
export function AccuracyDonut({ totals }: AccuracyDonutProps) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const parts = donutParts(totals)
  const percent = parts.percent === null ? t('dash') : t('percent', { value: parts.percent })
  const data = useMemo(
    () => [
      { key: 'correct', label: t('subjects.donut-correct'), value: parts.correct },
      { key: 'wrong', label: t('subjects.donut-wrong'), value: parts.wrong },
    ],
    [t, parts.correct, parts.wrong],
  )
  const fills = { correct: colors.donutCorrect, wrong: colors.donutWrong }
  const config = useMemo<ChartConfig>(
    () => ({
      correct: { label: t('subjects.donut-correct'), color: colors.donutCorrect },
      wrong: { label: t('subjects.donut-wrong'), color: colors.donutWrong },
    }),
    [t, colors.donutCorrect, colors.donutWrong],
  )

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
      <div className="relative shrink-0" style={{ width: DONUT_SIZE, height: DONUT_SIZE }}>
        <ChartContainer
          config={config}
          height={DONUT_SIZE}
          role="img"
          aria-label={t('subjects.donut-label', {
            correct: parts.correct,
            wrong: parts.wrong,
            percent,
          })}
        >
          <PieChart>
            <Tooltip
              isAnimationActive={false}
              content={({ active, payload }) => {
                const item = active
                  ? (payload?.[0]?.payload as (typeof data)[number] | undefined)
                  : undefined
                if (!item) return null
                return (
                  <ChartTooltipContent
                    label={item.label}
                    items={[
                      {
                        dataKey: item.label,
                        value: item.value,
                        color: fills[item.key as keyof typeof fills],
                      },
                    ]}
                  />
                )
              }}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              // A borda da cor do cartão separa as duas partes (2 px).
              stroke="var(--color-card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((item) => (
                <Cell key={item.key} fill={fills[item.key as keyof typeof fills]} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-2xl font-semibold tabular-nums">{percent}</span>
          <span className="text-muted-foreground text-xs">{t('subjects.donut-center')}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <ul className="flex flex-col gap-2">
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: colors.donutCorrect }}
            />
            <CircleCheck
              aria-hidden="true"
              className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400"
            />
            <span>
              {t('subjects.donut-correct')}:{' '}
              <span className="font-semibold tabular-nums">{parts.correct}</span>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: colors.donutWrong }}
            />
            <CircleX
              aria-hidden="true"
              className="size-4 shrink-0 text-red-700 dark:text-red-400"
            />
            <span>
              {t('subjects.donut-wrong')}:{' '}
              <span className="font-semibold tabular-nums">{parts.wrong}</span>
            </span>
          </li>
        </ul>
        <p className="text-muted-foreground text-xs">
          {t('subjects.donut-total', { count: totals.answered })}
        </p>
      </div>
    </div>
  )
}
