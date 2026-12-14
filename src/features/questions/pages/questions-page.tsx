// React
import { useEffect, useRef, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useAnswerQuestion } from '../hooks/use-answer-question'
import { useFilterInstant } from '../hooks/use-filter-instant'
import { useQuestionFilterOptions } from '../hooks/use-question-filter-options'
import { useQuestionList } from '../hooks/use-question-list'
import { useQuestionShortcuts } from '../hooks/use-question-shortcuts'
import { useQuestionSolver } from '../hooks/use-question-solver'
import { useQuestionsSearch } from '../hooks/use-questions-search'

// Lib
import {
  changeQuestionFilter,
  keepFiltersOfCourse,
  listActiveQuestionFilters,
} from '../lib/question-filters.lib'
import { clampPosition, indexInChunk } from '../lib/question-navigation.lib'
import { canAnswer } from '../lib/question-solver.lib'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { QuestionPager } from '../components/question-pager'
import { QuestionSkeleton } from '../components/question-skeleton'
import { QuestionWorkspace } from '../components/question-workspace'
import { QuestionsEmptyState } from '../components/questions-empty-state'
import { QuestionsFilterBar } from '../components/questions-filter-bar'

// Constants
import { QUESTION_CHUNK_SIZE } from '../constants/questions.constants'

// Types
import type { QuestionShortcut } from '../lib/question-shortcuts.lib'
import type { QuestionTab } from '../types/questions-components.types'
import type { QuestionFilterKey } from '../types/questions.types'

/** A origem das respostas dadas nesta tela (regras de Questões, §10). */
const ORIGIN = 'questions' as const

/**
 * A página de Questões (regras de Questões): os filtros do curso ativo, uma
 * questão por vez com a posição no endereço, a resolução com os atalhos de
 * teclado e as abas da questão.
 */
export function QuestionsPage() {
  const { t } = useTranslation('questions')
  const { activeCourse } = useStudentCourse()
  const courseId = activeCourse?.id ?? null
  const search = useQuestionsSearch()
  const { filters } = search
  const statusAt = useFilterInstant(`${courseId ?? ''}|${search.filtersKey}`)
  const options = useQuestionFilterOptions(courseId)
  const requested = clampPosition(search.position, undefined)
  const list = useQuestionList({ courseId, filters, statusAt, position: requested })
  const solver = useQuestionSolver()
  const [tab, setTab] = useState<QuestionTab>('solution')

  const total = list.data?.count
  const position = clampPosition(search.position, total)
  const question = list.data?.data[indexInChunk(position, QUESTION_CHUNK_SIZE)]
  const state = question ? solver.stateOf(question.id) : null
  const hasNext = total !== undefined && position < total
  const openQuestionId = useRef(question?.id)
  useEffect(() => {
    openQuestionId.current = question?.id
  })

  const answer = useAnswerQuestion((variables, result) => {
    solver.answered(variables.questionId, {
      choiceIndex: variables.choiceIndex,
      correct: result.answer.correct,
      correction: result.correction,
    })
    // A resposta que chega depois de o aluno passar adiante não mexe na aba
    // da questão nova.
    if (openQuestionId.current === variables.questionId) setTab('solution')
  })

  const { setFilters, setPosition } = search

  // A posição além do fim do recorte volta para a última (§4.1).
  useEffect(() => {
    if (total !== undefined && search.position !== undefined && search.position !== position) {
      setPosition(position)
    }
  }, [total, search.position, position, setPosition])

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

  const go = (target: number) => {
    if (total === undefined || target < 1 || target > total || target === position) return
    setTab('solution')
    setPosition(target)
  }

  const submit = () => {
    if (!question || !state || !canAnswer(state) || state.selected === null || answer.isPending) {
      return
    }
    answer.mutate({ questionId: question.id, choiceIndex: state.selected, origin: ORIGIN })
  }

  useQuestionShortcuts(Boolean(question), (shortcut: QuestionShortcut) => {
    if (!question || !state) return
    const count = question.alternatives.length
    if (shortcut.kind === 'select' && !answer.isPending)
      solver.select(question.id, shortcut.index, count)
    if (shortcut.kind === 'cut' && !answer.isPending) solver.cut(question.id, shortcut.index, count)
    if (shortcut.kind === 'next') go(position + 1)
    if (shortcut.kind === 'previous') go(position - 1)
    if (shortcut.kind === 'enter') {
      if (state.answered) go(position + 1)
      else submit()
    }
  })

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
        ) : question && state && total !== undefined ? (
          <>
            <QuestionPager position={position} total={total} onGo={go} />
            <QuestionWorkspace
              question={question}
              state={state}
              courseId={courseId}
              isSending={answer.isPending}
              hasNext={hasNext}
              tab={tab}
              onTabChange={setTab}
              onSelect={(index) => solver.select(question.id, index, question.alternatives.length)}
              onCut={(index) => solver.cut(question.id, index, question.alternatives.length)}
              onAnswer={submit}
              onNext={() => go(position + 1)}
            />
          </>
        ) : (
          <QuestionSkeleton />
        )}
      </div>
    </PageLayout>
  )
}
