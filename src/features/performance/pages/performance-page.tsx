// i18n
import { useTranslation } from 'react-i18next'

// Hooks
import { useStudentCourse } from '#/app/providers/student-course-provider'
import { usePerformance } from '../hooks/use-performance'
import { usePerformanceSearch } from '../hooks/use-performance-search'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/shared/components/ui/tabs'
import { EvolutionPanel } from '../components/evolution-panel'
import { MockExamHistory } from '../components/mock-exam-history'
import { MostMissedList } from '../components/most-missed-list'
import { PerformanceSummary } from '../components/performance-summary'
import {
  PerformanceEmpty,
  PerformanceError,
  PerformanceSkeleton,
} from '../components/performance-state'
import { QuizHistory } from '../components/quiz-history'
import { SubjectsPanel } from '../components/subjects-panel'

// Lib
import { hasNoAnswers } from '../lib/performance.lib'

// Constants
import { PERFORMANCE_TABS } from '../constants/performance.constants'

// Types
import type { PerformanceTab } from '../types/performance.types'

/**
 * Desempenho (regras de Desempenho): global, igual em qualquer curso. Os
 * números gerais no topo e as abas abaixo, com a vista no endereço (§9).
 */
export function PerformancePage() {
  const { t } = useTranslation('performance')
  const { activeCourseId, activeCourse, isLoading: courseLoading } = useStudentCourse()
  // §4.18: os nomes das disciplinas seguem o edital do curso ativo.
  const performance = usePerformance(activeCourseId, !courseLoading)
  const search = usePerformanceSearch()
  const data = performance.data

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={t('subtitle')} />
      {performance.isError && !data ? (
        <PerformanceError onRetry={() => void performance.refetch()} />
      ) : !data ? (
        <PerformanceSkeleton />
      ) : (
        <div className="flex flex-col gap-6">
          <PerformanceSummary summary={data.summary} />
          <Tabs
            value={search.tab}
            onValueChange={(value) => search.setTab(value as PerformanceTab)}
          >
            <div className="overflow-x-auto">
              <TabsList aria-label={t('tabs.label')}>
                {PERFORMANCE_TABS.map((tab) => (
                  <TabsTrigger key={tab} value={tab}>
                    {t(`tabs.${tab}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <TabsContent value="subjects" className="pt-2">
              {hasNoAnswers(data) ? (
                <PerformanceEmpty />
              ) : (
                <SubjectsPanel courseId={activeCourseId} courseName={activeCourse?.name ?? null} />
              )}
            </TabsContent>
            <TabsContent value="evolution" className="pt-2">
              {hasNoAnswers(data) ? (
                <PerformanceEmpty />
              ) : (
                <EvolutionPanel
                  evolution={data.evolution}
                  period={search.groupBy}
                  onPeriodChange={search.setGroupBy}
                />
              )}
            </TabsContent>
            <TabsContent value="missed" className="pt-2">
              {hasNoAnswers(data) ? (
                <PerformanceEmpty />
              ) : (
                <MostMissedList items={data.mostMissed} />
              )}
            </TabsContent>
            <TabsContent value="mock-exams" className="pt-2">
              <MockExamHistory items={data.mockExams} />
            </TabsContent>
            <TabsContent value="quizzes" className="pt-2">
              <QuizHistory items={data.quizzes} hasQuizzes={data.hasQuizzes} />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </PageLayout>
  )
}
