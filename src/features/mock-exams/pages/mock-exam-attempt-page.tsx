// React
import { useCallback } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link, getRouteApi } from '@tanstack/react-router'

// Icons
import { ArrowLeft } from 'lucide-react'

// Hooks
import { useExamSession } from '../hooks/use-exam-session'
import { useMockExamAttempt } from '../hooks/use-mock-exams'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { ExamView } from '../components/exam-view'
import { MockExamsError, MockExamsSkeleton } from '../components/mock-exams-state'
import { ResultView } from '../components/result-view'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { clampReview } from '../lib/mock-exam-result.lib'

// Types
import type { AttemptView } from '../types/mock-exams.types'

const route = getRouteApi('/_private/mock-exams/attempts/$attemptId')

/** A prova em andamento: a sessão vive só enquanto a tentativa está aberta. */
function ExamSessionView({ attempt }: { attempt: AttemptView }) {
  const session = useExamSession(attempt)
  return <ExamView attempt={attempt} session={session} />
}

/**
 * Uma tentativa (regras de Simulados, §4 e §7): a prova em andamento ou o
 * resultado, com a revisão no endereço.
 */
export function MockExamAttemptPage() {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  const { attemptId } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const query = useMockExamAttempt(attemptId)
  const attempt = query.data

  const setReview = useCallback(
    (position: number | null) => {
      void navigate({
        search: (previous) => ({ ...previous, review: position ?? undefined }),
        replace: true,
        resetScroll: false,
      })
    },
    [navigate],
  )

  return (
    <PageLayout>
      {attempt && (
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground w-fit">
          {/* §2.4 (D60): de um curso deixado, o simulado não abre; volta ao histórico. */}
          {attempt.courseLeft ? (
            <Link to="/performance" search={{ tab: 'mock-exams' }}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              {t('result.back-to-history')}
            </Link>
          ) : (
            <Link to="/mock-exams/$mockExamId" params={{ mockExamId: attempt.mockExamId }}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              {attempt.mockExamName}
            </Link>
          )}
        </Button>
      )}
      {query.isError ? (
        <MockExamsError onRetry={() => void query.refetch()} />
      ) : !attempt ? (
        <MockExamsSkeleton />
      ) : attempt.status === 'in_progress' ? (
        <>
          <Header title={attempt.mockExamName} subtitle={t('exam.subtitle')} />
          <ExamSessionView key={attempt.id} attempt={attempt} />
        </>
      ) : (
        <>
          <Header
            title={t('result.title', { name: attempt.mockExamName })}
            subtitle={t('result.subtitle', {
              date: formatDateTime(attempt.finishedAt ?? attempt.expiresAt, locale),
            })}
          />
          <ResultView
            attempt={attempt}
            review={clampReview(search.review, attempt.questions.length)}
            onReview={setReview}
          />
        </>
      )}
    </PageLayout>
  )
}
