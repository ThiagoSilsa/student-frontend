// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useFlashcardDeck } from '../hooks/use-flashcards'
import { useFlashcardsSearch } from '../hooks/use-flashcards-search'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { DeckBatchCard } from '../components/deck-batch-card'
import { DeckCounts } from '../components/deck-counts'
import { DeckTopics } from '../components/deck-topics'
import { FlashcardSessionView } from '../components/flashcard-session-view'
import {
  FlashcardsEmptyCourse,
  FlashcardsError,
  FlashcardsSkeleton,
} from '../components/flashcards-state'

// Lib
import { openGroupIds, toggleOpenGroup } from '#/shared/lib/open-groups.lib'

/**
 * O baralho do curso ativo (regras de Flashcards, §2 e §4), com as
 * disciplinas abertas do endereço; sem elas, a do assunto do endereço (§2.4).
 */
function DeckOverview({ courseId }: { courseId: string }) {
  const deck = useFlashcardDeck(courseId)
  const { topicId, open, setOpen } = useFlashcardsSearch()
  const openIds = openGroupIds({
    groups: deck.data?.disciplines ?? [],
    open,
    topicId: topicId ?? undefined,
  })

  if (deck.isError) return <FlashcardsError onRetry={() => void deck.refetch()} />
  if (!deck.data) return <FlashcardsSkeleton />
  if (deck.data.counts.total === 0) return <FlashcardsEmptyCourse />
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <DeckBatchCard deck={deck.data} />
        <DeckCounts counts={deck.data.counts} />
      </div>
      <DeckTopics
        disciplines={deck.data.disciplines}
        openIds={openIds}
        onToggle={(disciplineId) => setOpen(toggleOpenGroup(openIds, disciplineId))}
      />
    </div>
  )
}

/**
 * Flashcards: o baralho do curso com o lote do dia, ou a sessão de estudo
 * quando o endereço a pede (regras de Flashcards, §5.1). Trocar de curso
 * recomeça a sessão no baralho novo. Sem curso, o estado de escolher curso,
 * também no endereço da sessão: o baralho é de um curso (§2.6; D65).
 */
export function FlashcardsPage() {
  const { t } = useTranslation('flashcards')
  const { activeCourseId: courseId, activeCourse } = useStudentCourse()
  const { study, topicId } = useFlashcardsSearch()

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={activeCourse?.name} />
      {courseId === null ? (
        <CourseRequiredState part="flashcards" />
      ) : study ? (
        <FlashcardSessionView
          key={`${courseId}-${study}-${topicId ?? ''}`}
          courseId={courseId}
          mode={study}
          topicId={topicId}
        />
      ) : (
        <DeckOverview courseId={courseId} />
      )}
    </PageLayout>
  )
}
