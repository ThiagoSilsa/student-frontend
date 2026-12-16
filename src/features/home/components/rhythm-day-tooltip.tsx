// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Lib
import { formatCivilDate } from '#/shared/lib/civil-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { CORRECT_ICON_CLASS, WRONG_ICON_CLASS } from '#/shared/constants/answer-colors.constant'

// Types
import type { RhythmDayView, RhythmTooltipAlign } from '../lib/weekly-rhythm.lib'

interface RhythmDayTooltipProps {
  day: RhythmDayView
  align: RhythmTooltipAlign
}

/** A data da caixinha, curta para caber no celular ("terça-feira, 15 de dez."). */
const TOOLTIP_DATE = { weekday: 'long', day: 'numeric', month: 'short' } as const

/** Onde a caixinha se prende à coluna, pelo alinhamento (§3.7). */
const ALIGN_CLASS: Record<RhythmTooltipAlign, string> = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
}

/**
 * A caixinha do dia, acima da barra (regras do Início, §3.7; D58): o dia, o
 * total, os acertos e os erros, com o ícone da legenda ao lado de cada
 * número. Fica acima do total escrito, sem cobri-lo, e nas pontas da semana
 * se alinha pelo lado de dentro. É só para quem vê: a coluna já tem o mesmo
 * texto para o leitor de tela, e o mouse passa por ela sem prendê-la.
 */
export function RhythmDayTooltip({ day, align }: RhythmDayTooltipProps) {
  const { t, i18n } = useTranslation('home')
  const locale = languageTag(i18n.language)

  return (
    <div
      aria-hidden="true"
      data-testid="rhythm-day-tooltip"
      className={cn(
        'bg-popover text-popover-foreground pointer-events-none absolute bottom-full z-20 mb-1 flex w-max max-w-56 flex-col gap-0.5 rounded-md border px-2.5 py-1.5 text-left text-xs leading-4 shadow-md',
        ALIGN_CLASS[align],
      )}
    >
      <span className="text-muted-foreground whitespace-nowrap first-letter:uppercase">
        {formatCivilDate(day.date, locale, TOOLTIP_DATE)}
      </span>
      {day.state === 'future' ? (
        <span className="font-medium">{t('rhythm.week.tooltip-future')}</span>
      ) : day.answered === 0 ? (
        <span className="font-medium">{t('rhythm.week.tooltip-empty')}</span>
      ) : (
        <>
          <span className="font-semibold tabular-nums">
            {t('rhythm.week.tooltip-total', { count: day.answered })}
          </span>
          <span className="flex items-center gap-1 tabular-nums">
            <CircleCheck className={cn('size-3 shrink-0', CORRECT_ICON_CLASS)} />
            {t('rhythm.correct-count', { count: day.correct })}
          </span>
          <span className="flex items-center gap-1 tabular-nums">
            <CircleX className={cn('size-3 shrink-0', WRONG_ICON_CLASS)} />
            {t('rhythm.wrong-count', { count: day.wrong })}
          </span>
        </>
      )}
    </div>
  )
}
