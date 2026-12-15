// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { GraduationCap } from 'lucide-react'

// Components
import { HomeCard } from './home-card'
import { NextAction } from './next-action'
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { noticeStatus } from '../lib/contest-timeline.lib'
import { formatSalary } from '../lib/home-course.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { NOTICE_STATUS_CLASS, NOTICE_STATUS_ICON } from '../constants/notice-status.constants'

// Types
import type { HomeContinueStudying, HomeCourse } from '../types/home.types'

interface CourseCardProps {
  course: HomeCourse
  last: HomeContinueStudying | null
  today: string
  /** O card ocupa a linha inteira (curso livre, sem as datas, §9.2). */
  wide?: boolean
  className?: string
}

/** Um dado do concurso: o rótulo pequeno e o valor. */
function Fact({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5', className)}>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-sm font-medium break-words">{value}</dd>
    </div>
  )
}

/**
 * O card do curso ativo (regras do Início, §2.3 a §2.5): o concurso, a
 * situação do edital, os dados que o curso tem e a próxima ação (§4.1). No
 * curso livre, só o nome, o tamanho e a próxima ação.
 */
export function CourseCard({ course, last, today, wide = false, className }: CourseCardProps) {
  const { t, i18n } = useTranslation('home')
  const locale = languageTag(i18n.language)
  const status = noticeStatus(course, today)
  const StatusIcon = status ? NOTICE_STATUS_ICON[status] : null
  const subtitle = [course.position, course.organization].filter(Boolean).join(' · ')

  // §2.3: o dado que o curso não tem some, em vez de aparecer vazio.
  const facts = [
    course.board ? { key: 'board', label: t('course.board'), value: course.board } : null,
    course.vacancies
      ? {
          key: 'vacancies',
          label: t('course.vacancies'),
          value: course.vacancies.reserve
            ? t('course.vacancies-reserve', {
                immediate: course.vacancies.immediate.toLocaleString(locale),
                reserve: course.vacancies.reserve.toLocaleString(locale),
              })
            : t('course.vacancies-value', { count: course.vacancies.immediate }),
        }
      : null,
    course.salaryCents
      ? {
          key: 'salary',
          label: t('course.salary'),
          value: formatSalary(course.salaryCents, locale),
        }
      : null,
    course.notice ? { key: 'notice', label: t('course.notice'), value: course.notice } : null,
    {
      key: 'content',
      label: t('course.content'),
      value: `${t('course.disciplines', { count: course.disciplineCount })} · ${t('course.topics', { count: course.topicCount })}`,
    },
  ].filter((fact) => fact !== null)

  return (
    <HomeCard
      icon={GraduationCap}
      title={t('course.title')}
      className={className}
      aside={
        status && StatusIcon ? (
          <Badge
            variant="outline"
            className={cn('gap-1.5 px-2.5 py-1', NOTICE_STATUS_CLASS[status])}
            aria-label={t('course.status-label', { status: t(`course.status.${status}`) })}
          >
            <StatusIcon aria-hidden="true" />
            {t(`course.status.${status}`)}
          </Badge>
        ) : (
          <Badge variant="secondary" className="px-2.5 py-1">
            {t('course.free')}
          </Badge>
        )
      }
    >
      <div className={cn('flex flex-col gap-4', wide && 'lg:grid lg:grid-cols-2 lg:gap-8')}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xl leading-tight font-semibold tracking-tight">{course.name}</p>
            {subtitle ? <p className="text-muted-foreground text-sm">{subtitle}</p> : null}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            {facts.map((fact) => (
              // O tamanho do curso é o texto mais longo: ocupa duas colunas.
              <Fact
                key={fact.key}
                label={fact.label}
                value={fact.value}
                className={fact.key === 'content' ? 'col-span-2' : undefined}
              />
            ))}
          </dl>
        </div>
        {/* Sem o card das datas (§9.2), a próxima ação fica ao lado dos dados. */}
        <div className={cn('border-t pt-4', wide && 'lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8')}>
          <NextAction last={last} today={today} hasCourse />
        </div>
      </div>
    </HomeCard>
  )
}
