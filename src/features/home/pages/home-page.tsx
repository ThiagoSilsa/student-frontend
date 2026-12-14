// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useHomeSummary } from '../hooks/use-home-summary'

// Lib
import { examCountdown, firstName, greetingPeriod } from '../lib/home-header.lib'
import { brasiliaCivilDate, brasiliaHour } from '#/shared/lib/brasilia-week.lib'

// Components
import {
  ContinueCard,
  DailyGoalCard,
  ErrorNotebookCard,
  FlashcardsCard,
  MockExamCard,
  RankingCard,
} from '../components/home-cards'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** Quantos cards o Início tem, para o contorno do carregamento (§9). */
const CARD_COUNT = 6

/**
 * O Início do aluno (regras do Início): a saudação, o curso ativo e os seis
 * cards, cada um com o link para a página do assunto.
 */
export function HomePage() {
  const { t } = useTranslation('home')
  const { me, activeCourse } = useStudentCourse()
  const summary = useHomeSummary(activeCourse?.id ?? null)

  const now = new Date()
  const today = summary.data?.today ?? brasiliaCivilDate(now)
  const countdown = examCountdown(activeCourse?.examDate ?? null, today)
  const title = t(`greeting.${greetingPeriod(brasiliaHour(now))}`, {
    name: firstName(me?.name ?? ''),
  })
  const subtitle = [
    activeCourse?.name,
    countdown?.kind === 'today'
      ? t('countdown.today')
      : countdown
        ? t('countdown.days', { count: countdown.days })
        : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <PageLayout>
      <Header title={title} subtitle={subtitle} />

      {summary.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="font-medium">{t('error.title')}</p>
          <Button variant="outline" onClick={() => void summary.refetch()}>
            {t('error.retry')}
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy={summary.isPending}>
          {summary.data ? (
            <>
              <DailyGoalCard summary={summary.data} />
              <ContinueCard summary={summary.data} />
              <FlashcardsCard summary={summary.data} />
              <ErrorNotebookCard summary={summary.data} />
              <RankingCard summary={summary.data} />
              <MockExamCard summary={summary.data} />
            </>
          ) : (
            Array.from({ length: CARD_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-56 rounded-xl" />
            ))
          )}
        </div>
      )}
    </PageLayout>
  )
}
