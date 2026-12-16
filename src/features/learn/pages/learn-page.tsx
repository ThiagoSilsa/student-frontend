// React
import { useEffect, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useLearnIndex, useLearnSearch, useLearnTopic } from '../hooks/use-learn'
import { useLearnSearchParams } from '../hooks/use-learn-search-params'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { LearnSearchBox } from '../components/learn-search-box'
import { LearnSearchResults } from '../components/learn-search-results'
import {
  LearnEmptyCourse,
  LearnError,
  LearnSkeleton,
  LearnTopicSkeleton,
} from '../components/learn-state'
import { LearnTopicNav } from '../components/learn-topic-nav'
import { TopicPanel } from '../components/topic-panel'

// Lib
import { openGroupIds, toggleOpenGroup } from '#/shared/lib/open-groups.lib'

// Constants
import { LEARN_SEARCH_DEBOUNCE_MS, LEARN_SEARCH_MIN_LENGTH } from '../constants/learn.constants'

// Types
import type { LearnView } from '../types/learn.types'

/**
 * O Aprendizado. Sem curso, o estado de escolher curso, em qualquer endereço
 * (assunto, resumo, mapa ou busca): o Aprendizado é de um curso (regras de
 * Aprendizado, §2.7; D65).
 */
export function LearnPage() {
  const { t } = useTranslation('learn')
  const { activeCourseId: courseId, activeCourse } = useStudentCourse()

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={activeCourse?.name} />
      {courseId === null ? (
        <CourseRequiredState part="learn" />
      ) : (
        <CourseLearn courseId={courseId} />
      )}
    </PageLayout>
  )
}

/**
 * O Aprendizado do curso ativo (regras de Aprendizado, §2): o índice de
 * assuntos, com as disciplinas fechadas, o assunto aberto com os resumos ou o
 * mapa e a busca. O assunto, as disciplinas abertas, o modo, o resumo a abrir
 * e a busca ficam no endereço (§2.3, §2.5, §6.1 e §7.3).
 */
function CourseLearn({ courseId }: { courseId: string }) {
  const { t } = useTranslation('learn')
  const { search, update } = useLearnSearchParams()

  const index = useLearnIndex(courseId)
  const topics = index.data?.disciplines.flatMap((discipline) => discipline.topics) ?? []
  // §2.3: sem assunto, ou com um que não é do curso, abre o primeiro.
  const topicId = topics.some((topic) => topic.id === search.topicId)
    ? (search.topicId ?? null)
    : (topics[0]?.id ?? null)
  const topic = useLearnTopic(courseId, index.data ? topicId : null)
  // §2.5: as abertas do endereço; sem elas, a do assunto do endereço.
  const openIds = openGroupIds({
    groups: index.data?.disciplines ?? [],
    open: search.open,
    topicId: search.topicId,
  })

  // §7: o campo responde na hora; o endereço e a busca, depois da pausa.
  const [text, setText] = useState(search.q ?? '')
  useEffect(() => {
    const next = text.trim() === '' ? undefined : text
    if (next === search.q) return
    const timer = window.setTimeout(() => update({ ...search, q: next }), LEARN_SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [text, search, update])
  const query = (search.q ?? '').trim()
  const searching = query.length >= LEARN_SEARCH_MIN_LENGTH
  const results = useLearnSearch(courseId, query)

  // §2.5: escolher um assunto não fecha a disciplina dele.
  const selectTopic = (nextTopicId: string) => {
    setText('')
    update({ topicId: nextTopicId, open: openIds }, 'top')
  }
  const toggle = (disciplineId: string) =>
    update({ ...search, open: toggleOpenGroup(openIds, disciplineId) })
  const changeView = (view: LearnView, summaryId?: string) =>
    update({
      topicId: topicId ?? undefined,
      open: search.open,
      view: view === 'map' ? 'map' : undefined,
      summaryId,
    })
  // §2.5: abrir um resumo da busca mantém as abertas e abre a disciplina dele.
  const openSummary = (nextTopicId: string, summaryId: string) => {
    setText('')
    const owner = openGroupIds({
      groups: index.data?.disciplines ?? [],
      open: undefined,
      topicId: nextTopicId,
    })
    update(
      {
        topicId: nextTopicId,
        summaryId,
        open: search.open === undefined ? undefined : [...new Set([...openIds, ...owner])],
      },
      'top',
    )
  }

  const content = searching ? (
    results.isError ? (
      <LearnError onRetry={() => void results.refetch()} />
    ) : results.data ? (
      <LearnSearchResults result={results.data} onOpenSummary={openSummary} />
    ) : (
      <LearnTopicSkeleton />
    )
  ) : topic.isError ? (
    <LearnError onRetry={() => void topic.refetch()} />
  ) : topic.data ? (
    <TopicPanel
      topic={topic.data}
      view={search.view === 'map' ? 'map' : 'summaries'}
      focusSummaryId={search.summaryId ?? null}
      onViewChange={changeView}
    />
  ) : (
    <LearnTopicSkeleton />
  )

  return index.isError ? (
    <LearnError onRetry={() => void index.refetch()} />
  ) : !index.data ? (
    <LearnSkeleton />
  ) : topics.length === 0 ? (
    <LearnEmptyCourse />
  ) : (
    <div className="flex flex-col gap-5">
      <LearnSearchBox value={text} onChange={setText} />
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <details className="group lg:hidden">
            <summary className="bg-card cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium">
              {t('nav.toggle')}
            </summary>
            <div className="mt-3">
              <LearnTopicNav
                disciplines={index.data.disciplines}
                activeTopicId={searching ? null : topicId}
                openIds={openIds}
                onToggle={toggle}
                onSelect={selectTopic}
              />
            </div>
          </details>
          <div className="hidden lg:block">
            <LearnTopicNav
              disciplines={index.data.disciplines}
              activeTopicId={searching ? null : topicId}
              openIds={openIds}
              onToggle={toggle}
              onSelect={selectTopic}
            />
          </div>
        </aside>
        {content}
      </div>
    </div>
  )
}
