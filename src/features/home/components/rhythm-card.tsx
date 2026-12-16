// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Activity, ArrowRight, CircleCheck, CircleX } from 'lucide-react'

// Components
import { HomeCard, HomeCardNote, HomeCardNumber } from './home-card'
import { RhythmWeekChart } from './rhythm-week-chart'
import { Button } from '#/shared/components/ui/button'
import { Progress } from '#/shared/components/ui/progress'

// Lib
import { goalProgress } from '../lib/home-header.lib'
import { rhythmDays, todayRates, weekTotal } from '../lib/weekly-rhythm.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { CORRECT_ICON_CLASS, WRONG_ICON_CLASS } from '#/shared/constants/answer-colors.constant'

// Types
import type { ElementType } from 'react'
import type { HomeSummary } from '../types/home.types'

interface RhythmCardProps {
  summary: Pick<HomeSummary, 'today' | 'dailyGoal' | 'rhythm' | 'streak'>
  className?: string
}

/** Uma taxa de hoje: o ícone, a porcentagem e a contagem. */
function Rate({
  icon: Icon,
  iconClassName,
  value,
  label,
  count,
}: {
  icon: ElementType
  iconClassName: string
  value: string
  label: string
  count: string
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon aria-hidden="true" className={cn('mt-1 size-4 shrink-0', iconClassName)} />
      <div className="flex min-w-0 flex-col">
        <p className="text-lg leading-tight font-semibold tabular-nums">{value}</p>
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="text-muted-foreground text-xs">{count}</p>
      </div>
    </div>
  )
}

/**
 * "Seu ritmo" (regras do Início, §3.4 a §3.6): as questões de hoje, as taxas
 * de acerto e de erro, a meta do dia, a semana de segunda a domingo e a
 * sequência em texto. Global: não muda com o curso.
 */
export function RhythmCard({ summary, className }: RhythmCardProps) {
  const { t } = useTranslation('home')
  const { target, answeredToday } = summary.dailyGoal
  const correctToday = Math.min(summary.rhythm.correctToday, answeredToday)
  const wrongToday = answeredToday - correctToday
  const rates = todayRates(answeredToday, correctToday)
  const remaining = Math.max(0, target - answeredToday)
  const days = rhythmDays(summary.rhythm.week, summary.today)
  const total = weekTotal(days)
  const { days: streak, studiedToday } = summary.streak

  return (
    <HomeCard
      icon={Activity}
      title={t('rhythm.title')}
      className={className}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/performance">
            {t('rhythm.action')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="flex flex-col gap-3">
          <HomeCardNumber
            value={answeredToday}
            suffix={t('rhythm.answered-today', { count: answeredToday })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Rate
              icon={CircleCheck}
              iconClassName={CORRECT_ICON_CLASS}
              value={
                rates ? t('rhythm.percent', { value: rates.correctPercent }) : t('rhythm.dash')
              }
              label={t('rhythm.correct-rate')}
              count={t('rhythm.correct-count', { count: correctToday })}
            />
            <Rate
              icon={CircleX}
              iconClassName={WRONG_ICON_CLASS}
              value={rates ? t('rhythm.percent', { value: rates.wrongPercent }) : t('rhythm.dash')}
              label={t('rhythm.wrong-rate')}
              count={t('rhythm.wrong-count', { count: wrongToday })}
            />
          </div>
          {/* §3.1: a meta do dia, a preferência da conta. */}
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium">
              {t('rhythm.goal', { answered: answeredToday, target })}
            </p>
            <Progress
              value={goalProgress(answeredToday, target)}
              aria-label={t('rhythm.goal', { answered: answeredToday, target })}
              className="h-2"
            />
            <HomeCardNote>
              {remaining === 0
                ? t('rhythm.goal-done')
                : t('rhythm.goal-remaining', { count: remaining })}
            </HomeCardNote>
          </div>
          {/* §3.6: a sequência em texto discreto, sem fogo. */}
          {streak > 0 ? (
            <p className="text-muted-foreground text-xs">
              {t('rhythm.streak', { count: streak })}
              {studiedToday ? null : ` · ${t('rhythm.keep')}`}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h3 className="text-sm font-medium">{t('rhythm.week.title')}</h3>
            <p className="text-muted-foreground text-xs">
              {t('rhythm.week.total', { count: total })}
            </p>
          </div>
          <RhythmWeekChart days={days} />
        </div>
      </div>
    </HomeCard>
  )
}
