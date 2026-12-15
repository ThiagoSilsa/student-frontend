// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CalendarDays, Check } from 'lucide-react'

// Components
import { HomeCard, HomeCardNote } from './home-card'

// Lib
import { contestTimeline, examCountdown } from '../lib/contest-timeline.lib'
import { formatCivilDate } from '#/shared/lib/civil-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { TimelineStep } from '../lib/contest-timeline.lib'
import type { HomeCourse } from '../types/home.types'

interface ImportantDatesCardProps {
  course: HomeCourse
  today: string
  className?: string
}

/** A data curta de uma etapa ("18/11/2026"). */
const SHORT_DATE = { day: '2-digit', month: '2-digit', year: 'numeric' } as const

/**
 * "Datas importantes" (regras do Início, §2.7 a §2.9): a data da prova com a
 * contagem, e a linha do tempo do concurso com a etapa atual em destaque.
 */
export function ImportantDatesCard({ course, today, className }: ImportantDatesCardProps) {
  const { t, i18n } = useTranslation('home')
  const locale = languageTag(i18n.language)
  const countdown = examCountdown(course, today)
  const steps = contestTimeline(course, today)
  const short = (date: string) => formatCivilDate(date, locale, SHORT_DATE)

  /** A data da etapa como a tela escreve: o dia, o intervalo, "Adiada" ou "sem data". */
  const stepDate = (step: TimelineStep) => {
    if (step.postponed) return t('dates.postponed')
    if (step.start && step.end) {
      return t('dates.range', { from: short(step.start), to: short(step.end) })
    }
    if (step.start) return short(step.start)
    return t('dates.no-date')
  }
  /** O estado como texto: "Agora" ou "Próxima" na atual, para não depender da cor (§2.8). */
  const stepState = (step: TimelineStep) => {
    if (step.state === 'current') return step.started ? t('dates.state.now') : t('dates.state.next')
    return t(`dates.state.${step.state}`)
  }

  return (
    <HomeCard icon={CalendarDays} title={t('dates.title')} className={className}>
      <div className="flex flex-col gap-0.5">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {t('dates.exam')}
        </p>
        {course.examDate && !course.examPostponed ? (
          <p className="text-sm font-medium first-letter:uppercase">
            {formatCivilDate(course.examDate, locale, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        ) : null}
        <p
          className={cn(
            'text-2xl font-semibold tracking-tight',
            countdown.kind === 'postponed' && 'text-amber-700 dark:text-amber-400',
            (countdown.kind === 'no-date' || countdown.kind === 'done') && 'text-lg',
          )}
        >
          {countdown.kind === 'days'
            ? t('dates.countdown.days', { count: countdown.days })
            : t(`dates.countdown.${countdown.kind}`)}
        </p>
        {countdown.kind === 'postponed' ? (
          <HomeCardNote>{t('dates.postponed-note')}</HomeCardNote>
        ) : null}
      </div>

      <ol aria-label={t('dates.timeline')} className="mt-2 flex flex-col">
        {steps.map((step, index) => {
          const name = t(`dates.step.${step.key}`)
          const date = stepDate(step)
          const state = stepState(step)
          const isCurrent = step.state === 'current'
          return (
            <li
              key={step.key}
              aria-label={t('dates.step-label', { name, date, state })}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {/* O traço que liga uma etapa à seguinte. */}
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-5 bottom-0 left-[9px] w-0.5',
                    step.state === 'done' ? 'bg-primary/60' : 'bg-border',
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                  step.state === 'done' && 'border-primary bg-primary text-primary-foreground',
                  isCurrent && 'border-primary bg-card ring-primary/20 ring-4',
                  step.state === 'upcoming' && 'border-border bg-card',
                )}
              >
                {step.state === 'done' ? <Check className="size-3" strokeWidth={3} /> : null}
                {isCurrent ? <span className="bg-primary size-2 rounded-full" /> : null}
              </span>
              <div aria-hidden="true" className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-x-2">
                  <span
                    className={cn(
                      'text-sm',
                      isCurrent ? 'font-semibold' : 'font-medium',
                      step.state === 'upcoming' && 'text-muted-foreground',
                    )}
                  >
                    {name}
                  </span>
                  {isCurrent ? (
                    <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold">
                      {state}
                    </span>
                  ) : null}
                </div>
                <span
                  className={cn(
                    'text-muted-foreground text-xs tabular-nums',
                    step.postponed && 'font-medium text-amber-700 dark:text-amber-400',
                  )}
                >
                  {date}
                </span>
              </div>
            </li>
          )
        })}
      </ol>

      <p className="text-muted-foreground mt-auto pt-2 text-xs">{t('dates.source')}</p>
    </HomeCard>
  )
}
