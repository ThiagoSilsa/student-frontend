// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { RhythmDayTooltip } from './rhythm-day-tooltip'

// Lib
import { rhythmTooltipAlign } from '../lib/weekly-rhythm.lib'
import { formatCivilDate } from '#/shared/lib/civil-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import {
  CORRECT_FILL_CLASS,
  CORRECT_ICON_CLASS,
  WRONG_FILL_CLASS,
  WRONG_ICON_CLASS,
} from '#/shared/constants/answer-colors.constant'

// Types
import type { RhythmDayView } from '../lib/weekly-rhythm.lib'

interface RhythmWeekChartProps {
  days: readonly RhythmDayView[]
}

/** A data longa para o leitor de tela ("quarta-feira, 16 de dezembro"). */
const LONG_DATE = { weekday: 'long', day: 'numeric', month: 'long' } as const

/**
 * A semana de segunda a domingo do "Seu ritmo" (regras do Início, §3.5):
 * uma coluna por dia, empilhada em acertos (verde, embaixo) e erros
 * (vermelho, em cima), com o total escrito no topo, hoje em destaque e os dias
 * que ainda não chegaram vazios. Desenhada em HTML, com as cores validadas do
 * Desempenho (§4.13 das regras de Desempenho) e uma borda de 2 px da cor do
 * cartão entre as partes. Cada coluna é uma imagem com o texto inteiro do dia
 * e uma parada do teclado. A caixinha do dia (§3.7, D58) aparece acima do
 * total com o mouse, o foco ou o toque; o mouse que sai não apaga a do foco.
 */
export function RhythmWeekChart({ days }: RhythmWeekChartProps) {
  const { t, i18n } = useTranslation('home')
  const locale = languageTag(i18n.language)
  // O dia sob o mouse, e o escolhido pelo foco, pelo clique ou pelo toque (§3.7).
  const [hoveredDate, setHoveredDate] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const shownDate = hoveredDate ?? selectedDate

  const describe = (day: RhythmDayView) => {
    const date = formatCivilDate(day.date, locale, LONG_DATE)
    if (day.state === 'future') return t('rhythm.week.day-future', { date })
    if (day.answered === 0) return t('rhythm.week.day-empty', { date })
    return t('rhythm.week.day', {
      date,
      total: t('rhythm.week.tooltip-total', { count: day.answered }),
      correct: t('rhythm.correct-count', { count: day.correct }),
      wrong: t('rhythm.wrong-count', { count: day.wrong }),
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <ol aria-label={t('rhythm.week.label')} className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((day, index) => {
          const isToday = day.state === 'today'
          const isFuture = day.state === 'future'
          const isShown = day.date === shownDate
          return (
            <li key={day.date} className="min-w-0">
              <div
                role="img"
                tabIndex={0}
                aria-label={describe(day)}
                // Só o mouse: o toque escolhe pelo clique e não deve sair ao soltar.
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHoveredDate(day.date)
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') setHoveredDate(null)
                }}
                onFocus={() => setSelectedDate(day.date)}
                onBlur={() => setSelectedDate((current) => (current === day.date ? null : current))}
                onClick={() => setSelectedDate(day.date)}
                onKeyDown={(event) => {
                  if (event.key !== 'Escape') return
                  setHoveredDate(null)
                  setSelectedDate(null)
                }}
                className={cn(
                  'focus-visible:ring-ring/50 hover:bg-muted flex h-40 cursor-default flex-col items-center rounded-md px-0.5 pt-1 pb-1.5 outline-none focus-visible:ring-[3px]',
                  isToday && 'bg-primary/10 hover:bg-primary/15',
                  isShown && !isToday && 'bg-muted',
                )}
              >
                {/*
                  A área do gráfico: o total no topo da barra, a barra na base.
                  O alto da área fica reservado para o total da barra mais alta.
                */}
                <div aria-hidden="true" className="relative w-full flex-1">
                  <div className="absolute inset-x-0 top-5 bottom-0 flex flex-col justify-end">
                    {/* O total do dia, e acima dele a caixinha (§3.7); o dia futuro não tem número. */}
                    <span
                      className={cn(
                        'relative block h-4 shrink-0 text-center text-xs leading-4 tabular-nums',
                        isToday ? 'text-foreground font-semibold' : 'text-muted-foreground',
                      )}
                    >
                      {isFuture ? null : day.answered}
                      {isShown ? (
                        <RhythmDayTooltip
                          day={day}
                          align={rhythmTooltipAlign(index, days.length)}
                        />
                      ) : null}
                    </span>
                    {day.answered > 0 ? (
                      <div
                        className="mx-auto mt-1 flex w-full max-w-8 shrink-0 flex-col gap-[2px]"
                        style={{ height: `${day.heightPercent}%` }}
                      >
                        {day.wrong > 0 ? (
                          <span
                            className={cn(
                              'block min-h-[3px] basis-0 rounded-t-[4px]',
                              WRONG_FILL_CLASS,
                            )}
                            style={{ flexGrow: day.wrong }}
                          />
                        ) : null}
                        {day.correct > 0 ? (
                          <span
                            className={cn(
                              'block min-h-[3px] basis-0',
                              CORRECT_FILL_CLASS,
                              day.wrong === 0 && 'rounded-t-[4px]',
                            )}
                            style={{ flexGrow: day.correct }}
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1.5 text-[11px] leading-none capitalize',
                    isToday ? 'text-primary font-semibold' : 'text-muted-foreground',
                    isFuture && 'opacity-60',
                  )}
                >
                  {formatCivilDate(day.date, locale, { weekday: 'short' }).replace('.', '')}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 text-[10px] leading-none tabular-nums',
                    isToday ? 'text-primary font-semibold' : 'text-muted-foreground',
                    isFuture && 'opacity-60',
                  )}
                >
                  {isToday
                    ? t('rhythm.week.today')
                    : formatCivilDate(day.date, locale, { day: '2-digit', month: '2-digit' })}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
      {/* A legenda com ícone e texto, para a cor não ser a única pista (§4.13 de Desempenho). */}
      <div aria-hidden="true" className="flex flex-wrap items-center justify-center gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-[2px]', CORRECT_FILL_CLASS)} />
          <CircleCheck className={cn('size-3.5', CORRECT_ICON_CLASS)} />
          <span className="text-muted-foreground">{t('rhythm.week.correct')}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-[2px]', WRONG_FILL_CLASS)} />
          <CircleX className={cn('size-3.5', WRONG_ICON_CLASS)} />
          <span className="text-muted-foreground">{t('rhythm.week.wrong')}</span>
        </span>
      </div>
    </div>
  )
}
