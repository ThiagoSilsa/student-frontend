// React
import { useEffect, useMemo, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useFilterInstant } from '../hooks/use-filter-instant'
import { useQuestionFilterOptions } from '../hooks/use-question-filter-options'
import { useQuestionPage } from '../hooks/use-question-page'
import { useQuestionsSearch } from '../hooks/use-questions-search'

// Lib
import {
  changeQuestionFilter,
  keepFiltersOfCourse,
  listActiveQuestionFilters,
} from '../lib/question-filters.lib'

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
 * A página de Questões (regras de Questões): os filtros do curso ativo (ou
 * do catálogo inteiro sem curso, §2.3), as
 * questões em páginas de 5, 10 ou 20 com a página no endereço (§3.8 e §4.10),
 * cada uma com o responder e as abas dentro do cartão, os atalhos na questão
 * ativa (§4.11), e o "Criar caderno" com os filtros (§3.7).
 */
export function QuestionsPage() {
  const { t } = useTranslation('questions')
  // O curso vem de `/me`: sem curso é `null`, e a página mostra o catálogo
  // inteiro (§2.3); a lista dos cursos só dá o nome.
  const { activeCourseId: courseId, activeCourse } = useStudentCourse()
  const search = useQuestionsSearch()
  const { filters } = search
  const statusAt = useFilterInstant(`${courseId ?? ''}|${search.filtersKey}`)
  const options = useQuestionFilterOptions({ courseId, filters, statusAt })
  const scope = useMemo<QuestionListScope>(
    () => ({ kind: 'course', courseId, filters }),
    [courseId, filters],
  )
  const { setFilters, setPaging, paging } = search
  const page = useQuestionPage({ scope, statusAt, paging, setPaging })
  const { list, total, pageSize } = page

  // Trocar de curso, escolher o primeiro ou remover o último volta à
  // primeira página (§3.5; cursos e recorte, §5.13).
  const previousCourse = useRef(courseId)
  useEffect(() => {
    if (previousCourse.current !== courseId) {
      setPaging({ page: 1, pageSize })
    }
    previousCourse.current = courseId
  }, [courseId, pageSize, setPaging])

  // O filtro cujo valor o recorte não tem sai do endereço (§3.5); sem curso,
  // o recorte é o catálogo inteiro (§2.3).
  useEffect(() => {
    if (!options.data || options.data.courseId !== courseId) return
    const kept = keepFiltersOfCourse(filters, options.data)
    if (kept !== filters) setFilters(kept, { replace: true, keepPosition: true })
  }, [options.data, courseId, filters, setFilters])

  const changeFilter = (key: QuestionFilterKey, values: string[]) => {
    setFilters(changeQuestionFilter(filters, key, values, options.data))
  }
  const clearFilters = () => setFilters({})
  const filtered = listActiveQuestionFilters(filters).length > 0

  // §2.3: sem curso, "Todas as questões" no lugar do nome do curso.
  const count = options.data?.total ?? 0
  const subtitle =
    courseId === null
      ? options.data
        ? t('subtitle-all', { count })
        : t('subtitle-all-loading')
      : activeCourse && options.data
        ? t('subtitle', { course: activeCourse.name, count })
        : activeCourse?.name

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={subtitle} />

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
          <QuestionSolveArea page={page} scope={scope} />
        )}
      </div>
    </PageLayout>
  )
}
