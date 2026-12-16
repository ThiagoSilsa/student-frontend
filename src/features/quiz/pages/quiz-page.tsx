// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link, getRouteApi } from '@tanstack/react-router'

// Icons
import { ArrowLeft } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useQuizDetail } from '../hooks/use-quizzes'
import { useQuizRun } from '../hooks/use-quiz-run'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { QuizOverview } from '../components/quiz-overview'
import { QuizResult } from '../components/quiz-result'
import { QuizRunView } from '../components/quiz-run-view'
import { QuizError, QuizSkeleton, QuizUnavailable } from '../components/quiz-state'

// Constants
import { QUIZ_UNAVAILABLE_CODES } from '../constants/quiz.constants'

// Lib
import { isApiError } from '#/shared/lib/api-error'

// Types
import type { QuizDetail } from '../types/quiz.types'

const route = getRouteApi('/_private/quiz/$quizId')

/** A apresentação, a rodada ou o resultado de um quiz (regras de Quiz, §4, §5 e §7). */
function QuizSession({ detail }: { detail: QuizDetail }) {
  const session = useQuizRun(detail)

  if (session.run) {
    return (
      <QuizRunView
        detail={detail}
        run={session.run}
        isSending={session.isSending}
        onSelect={session.select}
        onCut={session.cut}
        onConfirm={session.confirm}
        onNext={session.next}
        onEnd={session.finish}
      />
    )
  }
  if (session.result) {
    return (
      <QuizResult
        detail={detail}
        records={session.result}
        onRedo={session.startWith}
        onBack={session.backToOverview}
      />
    )
  }
  return <QuizOverview detail={detail} onStart={session.start} />
}

/**
 * O quiz aberto pelo endereço. Sem curso, o estado de escolher curso, com o
 * link de volta aos quizzes: o quiz é de um curso (regras de Quiz, §2.7; D65).
 */
export function QuizPage() {
  const { t } = useTranslation('quiz')
  const { quizId } = route.useParams()
  const { activeCourseId: courseId } = useStudentCourse()

  return (
    <PageLayout>
      <Button asChild variant="ghost" size="sm" className="text-muted-foreground w-fit">
        <Link to="/quiz">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('back')}
        </Link>
      </Button>
      {courseId === null ? (
        <CourseRequiredState part="quiz" />
      ) : (
        <CourseQuiz courseId={courseId} quizId={quizId} />
      )}
    </PageLayout>
  )
}

/**
 * O quiz no curso ativo (regras de Quiz, §4 a §7). A rodada vive na página e
 * acaba ao trocar de curso (§5.5): a sessão é montada de novo por curso. Um
 * quiz que não está no curso mostra o aviso (§2.3).
 */
function CourseQuiz({ courseId, quizId }: { courseId: string; quizId: string }) {
  const detail = useQuizDetail(courseId, quizId)
  const unavailable =
    detail.isError &&
    isApiError(detail.error) &&
    QUIZ_UNAVAILABLE_CODES.includes(detail.error.code ?? '')

  return unavailable ? (
    <QuizUnavailable />
  ) : detail.isError ? (
    <QuizError onRetry={() => void detail.refetch()} />
  ) : !detail.data ? (
    <QuizSkeleton />
  ) : (
    <>
      <Header
        title={detail.data.title}
        subtitle={`${detail.data.name} · ${detail.data.disciplineName}`}
      />
      <QuizSession key={courseId} detail={detail.data} />
    </>
  )
}
