// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link, getRouteApi } from '@tanstack/react-router'

// Icons
import { ArrowLeft, Play } from 'lucide-react'

// Hooks
import { useMockExam } from '../hooks/use-mock-exams'
import { useStartMockExam } from '../hooks/use-start-mock-exam'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'
import { AttemptsTable } from '../components/attempts-table'
import { CompositionTable } from '../components/composition-table'
import { CutoffRules } from '../components/cutoff-rules'
import { MockExamFacts } from '../components/mock-exam-facts'
import { MockExamsError, MockExamsSkeleton } from '../components/mock-exams-state'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { formatPoints } from '../lib/mock-exam-result.lib'

const route = getRouteApi('/_private/mock-exams/$mockExamId')

/**
 * O simulado (regras de Simulados, §3 e §8): as regras antes de começar, a
 * composição, o corte, começar ou continuar e as tentativas.
 */
export function MockExamDetailPage() {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  const { mockExamId } = route.useParams()
  const detail = useMockExam(mockExamId)
  const start = useStartMockExam()
  const exam = detail.data

  return (
    <PageLayout>
      <Button asChild variant="ghost" size="sm" className="text-muted-foreground w-fit">
        <Link to="/mock-exams">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('title')}
        </Link>
      </Button>
      {detail.isError ? (
        <MockExamsError onRetry={() => void detail.refetch()} />
      ) : !exam ? (
        <MockExamsSkeleton />
      ) : (
        <>
          <Header title={exam.name} subtitle={exam.courseName}>
            <div className="flex flex-col items-start gap-2">
              <Button disabled={start.isPending} onClick={() => start.mutate(exam.id)}>
                <Play aria-hidden="true" className="size-4" />
                {exam.inProgress ? t('detail.continue') : t('detail.start')}
              </Button>
              {exam.inProgress && (
                <p className="text-primary text-sm font-medium">
                  {t('list.in-progress', {
                    time: formatDateTime(exam.inProgress.expiresAt, locale),
                  })}
                </p>
              )}
            </div>
          </Header>

          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardTitle className="text-base">{t('detail.before')}</CardTitle>
              <MockExamFacts
                questionCount={exam.questionCount}
                durationMinutes={exam.durationMinutes}
                alternatives={exam.alternatives}
              />
            </CardHeader>
            <CardContent className="px-5">
              <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>{t('detail.rule-correction')}</li>
                <li>{t('detail.rule-time')}</li>
                <li>{t('detail.rule-timeout')}</li>
                <li>{t('detail.rule-blank')}</li>
              </ul>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-3 py-5">
              <CardHeader className="px-5">
                <CardTitle className="text-base">{t('detail.composition')}</CardTitle>
                {!exam.complete && (
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    {t('detail.incomplete', {
                      max: formatPoints(exam.maxPoints, locale),
                      total: formatPoints(exam.totalPoints, locale),
                    })}
                  </p>
                )}
              </CardHeader>
              <CardContent className="px-5">
                <CompositionTable composition={exam.composition} />
              </CardContent>
            </Card>
            <Card className="gap-3 py-5">
              <CardHeader className="px-5">
                <CardTitle className="text-base">{t('detail.cutoff')}</CardTitle>
              </CardHeader>
              <CardContent className="px-5">
                <CutoffRules cutoff={exam.cutoff} totalPoints={exam.totalPoints} />
              </CardContent>
            </Card>
          </div>

          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardTitle className="text-base">{t('detail.attempts')}</CardTitle>
            </CardHeader>
            <CardContent className="px-5">
              <AttemptsTable attempts={exam.attempts} />
            </CardContent>
          </Card>
        </>
      )}
    </PageLayout>
  )
}
