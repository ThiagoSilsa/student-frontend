// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CalendarCheck, CalendarClock } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useRanking } from '../hooks/use-ranking'
import { useRankingSearch } from '../hooks/use-ranking-search'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { SelectFilter } from '#/shared/components/select-filter'
import { RankingMeCard } from '../components/ranking-me-card'
import { RankingError, RankingSkeleton } from '../components/ranking-state'
import { RankingTable } from '../components/ranking-table'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { weekForSearch } from '../lib/ranking-view.lib'

/**
 * Ranking (regras de Ranking): semanal e do curso ativo. Trocar de curso
 * troca o ranking e mantém a semana escolhida (§6). Sem curso, o estado de
 * escolher curso: o ranking é de um curso (§2.3).
 */
export function RankingPage() {
  const { t, i18n } = useTranslation('ranking')
  const { activeCourseId, activeCourse } = useStudentCourse()
  const { week, setWeek } = useRankingSearch()
  const ranking = useRanking(activeCourseId, week)
  const data = ranking.data
  const day = (date: string) => formatCivilDayMonth(date, i18n.language)

  return (
    <PageLayout>
      <Header
        title={t('title')}
        subtitle={activeCourse ? t('subtitle', { course: activeCourse.name }) : undefined}
      />
      {activeCourseId === null ? (
        <CourseRequiredState part="ranking" />
      ) : ranking.isError && !data ? (
        <RankingError onRetry={() => void ranking.refetch()} />
      ) : !data ? (
        <RankingSkeleton />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <SelectFilter
              className="w-full sm:w-72"
              value={data.week.start}
              onValueChange={(start) =>
                setWeek(start ? weekForSearch(data.weeks, start) : undefined)
              }
              options={data.weeks.map((item, index) => ({
                id: item.start,
                name: t(index === 0 ? 'week.current' : 'week.past', {
                  from: day(item.start),
                  to: day(item.end),
                }),
              }))}
              hideAllOption
              lockSingleOption={false}
              ariaLabel={t('week.label')}
            />
            <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
              {data.week.status === 'partial' ? (
                <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <CalendarCheck aria-hidden="true" className="size-4 shrink-0" />
              )}
              {t(data.week.status === 'partial' ? 'week.partial' : 'week.closed', {
                date: day(data.week.end),
              })}
            </p>
          </div>
          <RankingMeCard me={data.me} />
          <RankingTable entries={data.entries} />
          <p className="text-muted-foreground text-xs">{t('rule')}</p>
        </div>
      )}
    </PageLayout>
  )
}
