// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChartNoAxesColumn, ChartPie, Table2 } from 'lucide-react'

// Hooks
import { usePerformanceSearch } from '../hooks/use-performance-search'
import { usePerformanceSubjects } from '../hooks/use-performance-subjects'

// Components
import { CourseRequiredNote } from '#/shared/components/course-required'
import { SectionCard } from '#/shared/components/section-card'
import { Skeleton } from '#/shared/components/ui/skeleton'
import { AccuracyBarChart } from './accuracy-bar-chart'
import { AccuracyDonut } from './accuracy-donut'
import { PerformanceError } from './performance-state'
import { SubjectsTable } from './subjects-table'
import { SubjectsToolbar } from './subjects-toolbar'

// Lib
import { openGroupIds } from '#/shared/lib/open-groups.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { OUT_OF_SYLLABUS_BAR_ID } from '../constants/performance-chart.constants'

// Types
import type { SubjectsPanelProps } from '../types/performance-components.types'

/**
 * Por disciplina e assunto (regras de Desempenho, §4): o período, a rosca, o
 * gráfico da taxa por disciplina e a tabela que se expande nos assuntos, com a
 * posição na turma do curso ativo e os atalhos. Sem curso, tudo vale sobre o
 * que o aluno respondeu, e a coluna Turma convida a escolher um curso (§4.15).
 */
export function SubjectsPanel({ courseId, courseName }: SubjectsPanelProps) {
  const { t } = useTranslation('performance')
  const search = usePerformanceSearch()
  const subjects = usePerformanceSubjects(courseId, search.request)
  const data = subjects.data
  // §4.18: as disciplinas fora do edital também abrem e fecham.
  const openIds = data
    ? openGroupIds({
        groups: [...data.disciplines, ...(data.outOfSyllabus?.disciplines ?? [])],
        open: search.requestedOpen,
        topicId: undefined,
      })
    : []
  const outside = data?.outOfSyllabus
  const outsideBar = outside
    ? {
        id: OUT_OF_SYLLABUS_BAR_ID,
        name: t('subjects.out-of-syllabus'),
        answered: outside.answered,
        correct: outside.correct,
        questions: outside.questions,
        pendingErrors: outside.pendingErrors,
      }
    : null

  return (
    <div className="flex flex-col gap-4">
      <SubjectsToolbar
        period={search.period}
        customPeriod={search.customPeriod}
        onPeriodChange={search.setPeriod}
        onCustomPeriodChange={search.setCustomPeriod}
        // Enquanto o período novo carrega, as datas do anterior não aparecem.
        range={data && !subjects.isPlaceholderData ? data : null}
        classInfo={
          data && courseId !== null && courseName
            ? { course: courseName, size: data.classSize }
            : null
        }
      />
      {courseId === null && <CourseRequiredNote part="class" className="text-xs" />}
      {subjects.isError && !data ? (
        <PerformanceError onRetry={() => void subjects.refetch()} />
      ) : !data ? (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label={t('subjects.loading')}>
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : data.totals.answered === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed py-10 text-center">
          <p className="font-medium">{t('subjects.empty-period')}</p>
          <p className="text-muted-foreground max-w-md text-sm">
            {t('subjects.empty-period-hint')}
          </p>
        </div>
      ) : (
        <div
          className={cn(
            'flex flex-col gap-4 transition-opacity',
            subjects.isPlaceholderData && 'opacity-60',
          )}
          aria-busy={subjects.isPlaceholderData}
        >
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            {/* §4.17: o cartão da rosca fica com a altura do conteúdo, sem esticar até o vizinho. */}
            <SectionCard icon={ChartPie} title={t('subjects.donut-title')} className="self-start">
              <AccuracyDonut totals={data.totals} />
            </SectionCard>
            <SectionCard icon={ChartNoAxesColumn} title={t('subjects.chart-title')}>
              <AccuracyBarChart rows={data.disciplines} trailing={outsideBar} />
            </SectionCard>
          </div>
          <SectionCard
            icon={Table2}
            title={t('subjects.table-title')}
            description={t('subjects.table-description')}
          >
            <SubjectsTable
              disciplines={data.disciplines}
              outOfSyllabus={data.outOfSyllabus}
              openIds={openIds}
              // A troca parte da lista do endereço, e não só das abertas agora: a
              // disciplina aberta que não tem resposta neste período continua aberta
              // quando o aluno volta a um período em que ela aparece (§4.8).
              onToggle={(disciplineId) =>
                search.toggleDiscipline(disciplineId, search.requestedOpen ?? openIds)
              }
              sort={search.sort}
              onSortChange={search.setSort}
              hasClass={data.courseId !== null}
            />
          </SectionCard>
        </div>
      )}
    </div>
  )
}
