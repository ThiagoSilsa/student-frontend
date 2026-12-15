// React
import { useEffect, useMemo, useRef, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Charts
import { Cell, Pie, PieChart } from 'recharts'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { ChartContainer } from '#/shared/components/ui/chart'

// Hooks
import { useChartTheme } from '../hooks/use-chart-theme'

// Lib
import { cn } from '#/shared/lib/utils'
import { donutParts, donutShare } from '../lib/performance.lib'
import type { DonutShare } from '../lib/performance.lib'

// Constants
import {
  CORRECT_ICON_CLASS,
  DONUT_DIMMED_OPACITY,
  DONUT_SIZE,
  SEGMENT_GAP,
  WRONG_ICON_CLASS,
} from '../constants/performance-chart.constants'

// Types
import type { ChartConfig } from '#/shared/components/ui/chart'
import type { AccuracyDonutProps, DonutPart } from '../types/performance-components.types'

/** As duas partes, na ordem da rosca e da legenda. */
const PARTS: readonly DonutPart[] = ['correct', 'wrong']

/**
 * A rosca de acertos e erros do período (regras de Desempenho, §4.7, §4.13 e
 * §4.14): verde e vermelho, e, ao lado, a legenda com ícone, número e texto,
 * que é também a alternativa ao gráfico. Não há tooltip: o centro mostra a
 * taxa e, com o mouse numa parte, o foco ou o toque num item da legenda, ou
 * o toque numa parte, mostra aquela parte, e avisa o leitor de tela. Só
 * aparece com resposta no período.
 */
export function AccuracyDonut({ totals }: AccuracyDonutProps) {
  const { t } = useTranslation('performance')
  const colors = useChartTheme()
  const parts = donutParts(totals)
  const percent = parts.percent === null ? t('dash') : t('percent', { value: parts.percent })

  // A parte sob o mouse, e a escolhida pelo foco ou pelo toque (§4.14).
  const [hovered, setHovered] = useState<DonutPart | null>(null)
  const [selected, setSelected] = useState<DonutPart | null>(null)
  const shown = hovered ?? selected
  const rootRef = useRef<HTMLDivElement>(null)
  // O último ponteiro usado: o toque também dispara os eventos de mouse do SVG.
  const pointerRef = useRef<string>('mouse')
  // Se a parte já estava escolhida quando o dedo ou o botão desceu no item da legenda.
  const pressedSelectedRef = useRef(false)

  // §4.14: tocar fora da rosca e da legenda volta à taxa.
  useEffect(() => {
    if (selected === null) return
    const leave = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setSelected(null)
    }
    document.addEventListener('pointerdown', leave)
    return () => document.removeEventListener('pointerdown', leave)
  }, [selected])

  const data = useMemo(
    () => [
      { key: 'correct' as const, label: t('subjects.donut-correct'), value: parts.correct },
      { key: 'wrong' as const, label: t('subjects.donut-wrong'), value: parts.wrong },
    ],
    [t, parts.correct, parts.wrong],
  )
  const fills: Record<DonutPart, string> = { correct: colors.correct, wrong: colors.wrong }
  const config = useMemo<ChartConfig>(
    () => ({
      correct: { label: t('subjects.donut-correct'), color: colors.correct },
      wrong: { label: t('subjects.donut-wrong'), color: colors.wrong },
    }),
    [t, colors.correct, colors.wrong],
  )
  const count: Record<DonutPart, number> = { correct: parts.correct, wrong: parts.wrong }
  const shareText = (value: DonutShare | null) =>
    value === null
      ? t('dash')
      : t(
          value.bound === 'below'
            ? 'percent-below'
            : value.bound === 'above'
              ? 'percent-above'
              : 'percent',
          { value: value.value },
        )
  const share: Record<DonutPart, string> = {
    correct: shareText(donutShare(parts.percent, parts.correct, totals.answered)),
    wrong: shareText(donutShare(parts.wrongPercent, parts.wrong, totals.answered)),
  }
  const partLabel = (part: DonutPart) =>
    t(part === 'correct' ? 'subjects.donut-center-correct' : 'subjects.donut-center-wrong', {
      count: count[part],
    })

  /** Toca uma parte da rosca: escolhe, ou volta à taxa se já estava escolhida. */
  const toggle = (part: DonutPart) => setSelected((current) => (current === part ? null : part))

  return (
    <div
      ref={rootRef}
      className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:flex-col xl:flex-row"
      onPointerDownCapture={(event) => {
        pointerRef.current = event.pointerType
      }}
      onPointerMoveCapture={(event) => {
        pointerRef.current = event.pointerType
      }}
    >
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
          {/* Sem a camada de teclado do recharts: o teclado usa a legenda (§4.14). */}
          <PieChart accessibilityLayer={false}>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              // A borda da cor do cartão separa as duas partes (2 px).
              stroke={SEGMENT_GAP.stroke}
              strokeWidth={SEGMENT_GAP.strokeWidth}
              isAnimationActive={false}
              // §4.17: sem cursor de mão; no computador o clique não faz nada, o mouse já mostra a parte.
              onMouseEnter={(_, index) => {
                if (pointerRef.current === 'mouse') setHovered(data[index]?.key ?? null)
              }}
              onMouseLeave={() => setHovered(null)}
              onClick={(_, index) => {
                const part = data[index]?.key
                if (part && pointerRef.current !== 'mouse') toggle(part)
              }}
            >
              {data.map((item) => (
                <Cell
                  key={item.key}
                  data-part={item.key}
                  fill={fills[item.key]}
                  fillOpacity={shown && shown !== item.key ? DONUT_DIMMED_OPACITY : 1}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div
          data-testid="donut-center"
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          {shown ? (
            <>
              <span className="text-lg leading-tight font-semibold tabular-nums">
                {partLabel(shown)}
              </span>
              <span className="text-muted-foreground text-xs">
                {t('subjects.donut-center-share', { percent: share[shown] })}
              </span>
            </>
          ) : (
            <>
              <span className="text-2xl font-semibold tabular-nums">{percent}</span>
              <span className="text-muted-foreground text-xs">{t('subjects.donut-center')}</span>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <ul className="flex flex-col gap-1">
          {PARTS.map((part) => {
            const Icon = part === 'correct' ? CircleCheck : CircleX
            return (
              <li key={part}>
                <button
                  type="button"
                  aria-pressed={shown === part}
                  className={cn(
                    'hover:bg-accent focus-visible:ring-ring flex items-center gap-2 rounded-md px-2 py-1 text-left outline-none focus-visible:ring-2',
                    shown === part && 'bg-accent',
                  )}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setHovered(part)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') setHovered(null)
                  }}
                  onPointerDown={() => {
                    pressedSelectedRef.current = selected === part
                  }}
                  onFocus={() => setSelected(part)}
                  onBlur={() => setSelected((current) => (current === part ? null : current))}
                  onClick={(event) => {
                    // O teclado já escolheu pelo foco; o toque ou o clique alterna.
                    if (event.detail === 0) return
                    setSelected(pressedSelectedRef.current ? null : part)
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: fills[part] }}
                  />
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'size-4 shrink-0',
                      part === 'correct' ? CORRECT_ICON_CLASS : WRONG_ICON_CLASS,
                    )}
                  />
                  <span>
                    {t(part === 'correct' ? 'subjects.donut-correct' : 'subjects.donut-wrong')}:{' '}
                    <span className="font-semibold tabular-nums">{count[part]}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="text-muted-foreground px-2 text-xs">
          {t('subjects.donut-total', { count: totals.answered })}
        </p>
      </div>
    </div>
  )
}
