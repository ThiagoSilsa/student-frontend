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
import {
  effectiveQuestionScope,
  filtersForScopeChange,
  notebookCourseId,
  scopeFiltersAction,
  unknownDisciplineIds,
} from '../lib/question-scope.lib'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { CreateNotebookFromFilters } from '../components/create-notebook-from-filters'
import { QuestionScopeToggle } from '../components/question-scope-toggle'
import { QuestionSkeleton } from '../components/question-skeleton'
import { QuestionSolveArea } from '../components/question-solve-area'
import { QuestionsEmptyState } from '../components/questions-empty-state'
import { QuestionsFilterBar } from '../components/questions-filter-bar'

// Types
import type { QuestionFilterKey, QuestionListScope, QuestionScope } from '../types/questions.types'

/**
 * A página de Questões (regras de Questões): a chave "Meu curso / Todas as
 * questões" com curso (§2.4), os filtros do curso ativo (ou do catálogo
 * inteiro em "Todas" e sem curso, §2.3 e §3.16), as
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
  // §2.4: sem curso, só o catálogo inteiro; com curso, "Meu curso" por padrão.
  const questionScope = effectiveQuestionScope(courseId, search.scope)
  const statusAt = useFilterInstant(`${courseId ?? ''}|${questionScope}|${search.filtersKey}`)
  const options = useQuestionFilterOptions({
    courseId,
    scope: questionScope,
    filters,
    statusAt,
  })
  // As opções que valem para a tela: as do recorte em uso, e não as de antes da troca.
  const current =
    options.data?.courseId === courseId && options.data.scope === questionScope
      ? options.data
      : undefined
  // §3.16: em "Meu curso", uma disciplina que o curso não tem pode ser do
  // sistema (um link antigo); as opções de "Todas" dizem se é.
  const unknownDisciplines = useMemo(
    () => (current && questionScope === 'course' ? unknownDisciplineIds(filters, current) : []),
    [current, questionScope, filters],
  )
  const catalogCheck = useQuestionFilterOptions({
    courseId,
    scope: 'all',
    filters: {},
    statusAt,
    enabled: unknownDisciplines.length > 0,
  })
  const scope = useMemo<QuestionListScope>(
    () => ({ kind: 'course', courseId, questionScope, filters }),
    [courseId, questionScope, filters],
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
  // o recorte é o catálogo inteiro (§2.3). §3.16: em "Meu curso", a
  // disciplina do sistema leva a "Todas", com o filtro; enquanto as opções
  // de "Todas" não dizem se é, nada sai.
  const catalogOptions = catalogCheck.data
  const catalogFailed = catalogCheck.isError
  const scopeAction = useMemo(
    () =>
      current
        ? scopeFiltersAction({
            filters,
            unknownIds: unknownDisciplines,
            catalogOptions,
            catalogFailed,
            kept: keepFiltersOfCourse(filters, current),
          })
        : null,
    [current, filters, unknownDisciplines, catalogOptions, catalogFailed],
  )
  useEffect(() => {
    if (scopeAction?.kind === 'show-all') {
      setFilters(filters, { replace: true, keepPosition: true, scope: 'all' })
    } else if (scopeAction?.kind === 'keep') {
      setFilters(scopeAction.filters, { replace: true, keepPosition: true })
    }
  }, [scopeAction, filters, setFilters])
  // Enquanto o endereço antigo se resolve, a lista do curso (sem questão pela
  // disciplina do sistema) não aparece: o vazio ofereceria limpar o filtro.
  const resolvingScope = scopeAction?.kind === 'wait' || scopeAction?.kind === 'show-all'

  const changeFilter = (key: QuestionFilterKey, values: string[]) => {
    setFilters(changeQuestionFilter(filters, key, values, current))
  }
  // §3.16: trocar de escopo tira a disciplina e volta à primeira página.
  const changeScope = (next: QuestionScope) => {
    if (next !== questionScope) setFilters(filtersForScopeChange(filters), { scope: next })
  }
  const clearFilters = () => setFilters({})
  const filtered = listActiveQuestionFilters(filters).length > 0

  // §2.3 e §3.16: sem curso e em "Todas", "Todas as questões" no lugar do nome do curso.
  const count = options.data?.total ?? 0
  const subtitle =
    questionScope === 'all'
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
        {courseId !== null && (
          <QuestionScopeToggle
            scope={questionScope}
            courseName={activeCourse?.name}
            onChange={changeScope}
          />
        )}
        <QuestionsFilterBar
          filters={filters}
          options={current}
          total={total}
          onChange={changeFilter}
          onClear={clearFilters}
          action={
            <CreateNotebookFromFilters
              // Cadernos §3.5: em "Todas", o caderno é do catálogo inteiro.
              courseId={notebookCourseId(courseId, questionScope)}
              filters={filters}
              total={total}
              statusAt={statusAt}
            />
          }
        />

        {resolvingScope ? (
          <QuestionSkeleton />
        ) : list.isError ? (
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
