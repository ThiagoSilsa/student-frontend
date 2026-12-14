// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Flame } from 'lucide-react'

// Lib
import { streakDays } from '../lib/streak-flame.lib'
import { formatCivilDate } from '#/shared/lib/civil-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { StreakDayView } from '../lib/streak-flame.lib'
import type { HomeSummary } from '../types/home.types'

/** O tamanho do fogo de cada nível, de 1 a 7 (regras do Início, §3.3). */
const FLAME_SIZES = [
  'size-3',
  'size-3.5',
  'size-4',
  'size-[18px]',
  'size-5',
  'size-[22px]',
  'size-6',
]

/** A cor esquenta com a sequência: âmbar no começo, laranja, e vermelho do 6º dia em diante. */
function flameColor(level: number): string {
  if (level <= 2) return 'text-amber-400 fill-amber-400/30'
  if (level <= 5) return 'text-orange-500 fill-orange-500/30'
  return 'text-red-500 fill-red-500/40'
}

interface StreakWeekProps {
  summary: Pick<HomeSummary, 'today' | 'streak'>
}

/**
 * Os últimos 7 dias no card da meta (regras do Início, §3.3): fogo nos dias
 * com resposta, crescendo com a sequência até o sétimo dia; sem fogo nos
 * outros; hoje sem resposta fica em aberto.
 */
export function StreakWeek({ summary }: StreakWeekProps) {
  const { t, i18n } = useTranslation('home')
  const locale = languageTag(i18n.language)
  const days = streakDays(summary.streak.lastDays, summary.today)

  const describe = (day: StreakDayView) => {
    const date = formatCivilDate(day.date, locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
    if (day.state === 'flame') return t('goal.week.flame', { date, count: day.days })
    if (day.state === 'open') return t('goal.week.open', { date })
    return t('goal.week.missed', { date })
  }

  return (
    <ol aria-label={t('goal.week.label')} className="mt-1 grid grid-cols-7 gap-1">
      {days.map((day) => (
        <li key={day.date} aria-label={describe(day)} className="flex flex-col items-center gap-1">
          <span aria-hidden="true" className="flex size-6 items-end justify-center">
            {day.state === 'flame' ? (
              <Flame className={cn(FLAME_SIZES[day.level - 1], flameColor(day.level))} />
            ) : (
              <span
                className={cn(
                  'mb-1 block size-2.5 rounded-full',
                  day.state === 'open'
                    ? 'border-muted-foreground/60 border border-dashed'
                    : 'bg-muted-foreground/25',
                )}
              />
            )}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'text-muted-foreground text-[11px] leading-none capitalize',
              day.date === summary.today && 'text-foreground font-semibold',
            )}
          >
            {formatCivilDate(day.date, locale, { weekday: 'short' }).replace('.', '')}
          </span>
        </li>
      ))}
    </ol>
  )
}
