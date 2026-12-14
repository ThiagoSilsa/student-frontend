// React
import { useEffect, useMemo, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useFilterInstant } from '../hooks/use-filter-instant'
import { useQuestionFilterOptions } from '../hooks/use-question-filter-options'
import { useQuestionList } from '../hooks/use-question-list'
import { useQuestionSession } from '../hooks/use-question-session'
import { useQuestionsSearch } from '../hooks/use-questions-search'

// Lib
import {
  changeQuestionFilter,
  keepFiltersOfCourse,
  listActiveQuestionFilters,
} from '../lib/question-filters.lib'
import { clampPosition } from '../lib/question-navigation.lib'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { CreateNotebookFromFilters } from '../components/create-notebook-from-filters'
import { QuestionSolveArea } from '../components/question-solve-area'
import { QuestionsEmptyState } from '../components/questions-empty-state'
import { QuestionsFilterBar } from '../components/questions-filter-bar'

// Types
import type { QuestionFilterKey, QuestionListScope } from '../types/questions.types'

/**
 * A página de Questões (regras de Questões): os filtros do curso ativo, uma
 * questão por vez com a posição no endereço, a resolução com os atalhos de
 * teclado e as abas da questão, e o "Criar caderno" com os filtros (§3.7).
 */
export function QuestionsPage() {
  const { t } = useTranslation('questions')
  const { activeCourse } = useStudentCourse()
  const courseId = activeCourse?.id ?? null
  const search = useQuestionsSearch()
  const { filters } = search
  const statusAt = useFilterInstant(`${courseId ?? ''}|${search.filtersKey}`)
  const options = useQuestionFilterOptions(courseId)
  const scope = useMemo<QuestionListScope | null>(
    () => (courseId ? { kind: 'course', courseId, filters } : null),
    [courseId, filters],
  )
  const list = useQuestionList({
    scope,
    statusAt,
    position: clampPosition(search.position, undefined),
  })
  const { setFilters, setPosition } = search
  const session = useQuestionSession({
    scope,
    list: list.data,
    requestedPosition: search.position,
    setPosition,
  })
  const total = session.total

  // Trocar de curso volta à primeira questão (§3.5).
  const previousCourse = useRef(courseId)
  useEffect(() => {
    if (previousCourse.current !== null && previousCourse.current !== courseId) setPosition(1)
    previousCourse.current = courseId
  }, [courseId, setPosition])

  // O filtro cujo valor o curso não tem sai do endereço (§3.5).
  useEffect(() => {
    if (!options.data || options.data.courseId !== courseId) return
    const kept = keepFiltersOfCourse(filters, options.data)
    if (kept !== filters) setFilters(kept, { replace: true, keepPosition: true })
  }, [options.data, courseId, filters, setFilters])

  const changeFilter = (key: QuestionFilterKey, value: string | undefined) => {
    setFilters(changeQuestionFilter(filters, key, value, options.data))
  }
  const clearFilters = () => setFilters({})
  const filtered = listActiveQuestionFilters(filters).length > 0

  const subtitle = activeCourse
    ? t('subtitle', { course: activeCourse.name, count: options.data?.total ?? 0 })
    : undefined

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={options.data ? subtitle : activeCourse?.name} />

      <div className="flex flex-col gap-4">
        <QuestionsFilterBar
          filters={filters}
          options={options.data}
          total={total}
          onChange={changeFilter}
          onClear={clearFilters}
          action={
            <CreateNotebookFromFilters
              courseId={courseId}
              filters={filters}
              total={total}
              statusAt={statusAt}
            />
          }
        />

        {list.isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="font-medium">{t('error.title')}</p>
            <Button variant="outline" onClick={() => void list.refetch()}>
              {t('error.retry')}
            </Button>
          </div>
        ) : total === 0 ? (
          <QuestionsEmptyState filtered={filtered} onClear={clearFilters} />
        ) : (
          <QuestionSolveArea session={session} scope={scope} />
        )}
      </div>
    </PageLayout>
  )
}
