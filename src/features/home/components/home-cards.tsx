// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import {
  ArrowRight,
  FileCheck2,
  Flame,
  GalleryVerticalEnd,
  ListChecks,
  NotebookPen,
  PlayCircle,
  Trophy,
} from 'lucide-react'

// Components
import { StreakWeek } from './streak-week'
import { HomeCard, HomeCardNote, HomeCardNumber } from './home-card'
import { Button } from '#/shared/components/ui/button'
import { Progress } from '#/shared/components/ui/progress'

// Lib
import { describeAnsweredAt } from '../lib/answered-at.lib'
import { goalProgress } from '../lib/home-header.lib'
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { formatReturnTime } from '#/shared/lib/flashcard-return.lib'

// Types
import type { HomeSummary } from '../types/home.types'

type CardProps = { summary: HomeSummary }

/** O botão do pé de um card: o rótulo e a seta. */
function ActionLabel({ label }: { label: string }) {
  return (
    <>
      {label}
      <ArrowRight aria-hidden="true" />
    </>
  )
}

/** Meta do dia e sequência (regras do Início, §3). */
export function DailyGoalCard({ summary }: CardProps) {
  const { t } = useTranslation('home')
  const { target, answeredToday } = summary.dailyGoal
  const { days, studiedToday } = summary.streak
  const remaining = Math.max(0, target - answeredToday)

  return (
    <HomeCard
      icon={ListChecks}
      title={t('goal.title')}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/questions">
            <ActionLabel label={t('goal.action')} />
          </Link>
        </Button>
      }
    >
      <HomeCardNumber value={answeredToday} suffix={t('goal.progress', { target })} />
      <Progress
        value={goalProgress(answeredToday, target)}
        aria-label={t('goal.title')}
        className="h-2"
      />
      <HomeCardNote>
        {remaining === 0 ? t('goal.done') : t('goal.remaining', { count: remaining })}
      </HomeCardNote>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
        <Flame
          aria-hidden="true"
          className={days > 0 ? 'size-4 text-orange-500' : 'text-muted-foreground size-4'}
        />
        {days > 0 ? t('goal.streak', { count: days }) : t('goal.streak-zero')}
      </p>
      {!studiedToday && days > 0 ? <HomeCardNote>{t('goal.keep')}</HomeCardNote> : null}
      <StreakWeek summary={summary} />
    </HomeCard>
  )
}

/** Continuar de onde parou (§4). */
export function ContinueCard({ summary }: CardProps) {
  const { t, i18n } = useTranslation('home')
  const last = summary.continueStudying

  if (!last) {
    return (
      <HomeCard
        icon={PlayCircle}
        title={t('continue.title')}
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/questions">
              <ActionLabel label={t('continue.start')} />
            </Link>
          </Button>
        }
      >
        <HomeCardNote>{t('continue.empty')}</HomeCardNote>
      </HomeCard>
    )
  }

  const when = describeAnsweredAt(last.answeredAt, summary.today, i18n.language)
  return (
    <HomeCard
      icon={PlayCircle}
      title={t('continue.title')}
      action={
        // Os filtros de Questões são listas (regras de Questões, §3.11).
        <Button asChild size="sm">
          <Link to="/questions" search={{ topicIds: [last.topicId] }}>
            <ActionLabel label={t('continue.action')} />
          </Link>
        </Button>
      }
    >
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {last.disciplineName}
      </p>
      <p className="text-base leading-snug font-semibold">{last.topicName}</p>
      <HomeCardNote>
        {when.kind === 'days-ago'
          ? t('continue.days-ago', { count: when.days })
          : t(`continue.${when.kind}`, { time: when.time })}
      </HomeCardNote>
    </HomeCard>
  )
}

/** Flashcards do dia (§5). */
export function FlashcardsCard({ summary }: CardProps) {
  const { t, i18n } = useTranslation('home')
  const { dueToday, reviewToday, newToday, reviewedToday, deckSize, returningCount, nextReturnAt } =
    summary.flashcards
  // §5.1: com o lote concluído, o card diz isso e quantos foram revisados hoje.
  const batchDone = dueToday === 0 && reviewedToday > 0

  return (
    <HomeCard
      icon={GalleryVerticalEnd}
      title={t('flashcards.title')}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/flashcards">
            <ActionLabel label={t('flashcards.action')} />
          </Link>
        </Button>
      }
    >
      {deckSize === 0 ? (
        <HomeCardNote>{t('flashcards.empty')}</HomeCardNote>
      ) : (
        <>
          {batchDone ? (
            <p className="text-base leading-snug font-semibold">{t('flashcards.done')}</p>
          ) : (
            <>
              <HomeCardNumber value={dueToday} suffix={t('flashcards.due', { count: dueToday })} />
              {/* Regras de Flashcards, §4.6: os vencidos e os novos do dia. */}
              <HomeCardNote>
                {t('flashcards.split-review', { count: reviewToday })} ·{' '}
                {t('flashcards.split-new', { count: newToday })}
              </HomeCardNote>
            </>
          )}
          {/* §5.3: os cards que voltam em minutos e a hora do próximo. */}
          {returningCount > 0 && nextReturnAt !== null ? (
            <HomeCardNote>
              {t('flashcards.returning', {
                count: returningCount,
                time: formatReturnTime(nextReturnAt, i18n.language),
              })}
            </HomeCardNote>
          ) : null}
          <HomeCardNote>
            {reviewedToday > 0
              ? t('flashcards.reviewed-today', { count: reviewedToday })
              : t('flashcards.deck', { count: deckSize })}
          </HomeCardNote>
        </>
      )}
    </HomeCard>
  )
}

/** Caderno de erros da semana (§6). */
export function ErrorNotebookCard({ summary }: CardProps) {
  const { t, i18n } = useTranslation('home')
  const notebook = summary.errorNotebook
  const week = t('errors.last-week', {
    from: formatCivilDayMonth(notebook.lastWeekStart, i18n.language),
    to: formatCivilDayMonth(notebook.lastWeekEnd, i18n.language),
  })

  return (
    <HomeCard
      icon={NotebookPen}
      title={t('errors.title')}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/notebooks" search={{ tab: 'weekly' }}>
            <ActionLabel label={t('errors.action')} />
          </Link>
        </Button>
      }
    >
      {notebook.lastWeekQuestions > 0 ? (
        <HomeCardNumber
          value={notebook.lastWeekQuestions}
          suffix={t('errors.questions', { count: notebook.lastWeekQuestions })}
        />
      ) : (
        <p className="text-base font-medium">{t('errors.none')}</p>
      )}
      <HomeCardNote>{week}</HomeCardNote>
      <HomeCardNote>
        {notebook.currentWeekQuestions > 0
          ? t('errors.current', { count: notebook.currentWeekQuestions })
          : t('errors.current-zero')}
      </HomeCardNote>
    </HomeCard>
  )
}

/** Posição no ranking (§7). */
export function RankingCard({ summary }: CardProps) {
  const { t } = useTranslation('home')
  const { position, total, correct, gapToNext } = summary.ranking

  return (
    <HomeCard
      icon={Trophy}
      title={t('ranking.title')}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/ranking">
            <ActionLabel label={t('ranking.action')} />
          </Link>
        </Button>
      }
    >
      <HomeCardNumber
        value={t('ranking.position', { position })}
        suffix={t('ranking.of', { total })}
      />
      <HomeCardNote>{t('ranking.correct', { count: correct })}</HomeCardNote>
      <p className="text-sm font-medium">
        {gapToNext === null ? t('ranking.first') : t('ranking.gap', { count: gapToNext })}
      </p>
    </HomeCard>
  )
}

/** Próximo simulado (§8). */
export function MockExamCard({ summary }: CardProps) {
  const { t } = useTranslation('home')
  const exam = summary.nextMockExam

  return (
    <HomeCard
      icon={FileCheck2}
      title={t('mock-exam.title')}
      action={
        <Button asChild variant="outline" size="sm">
          {exam.status === 'pending' ? (
            <Link to="/mock-exams/$mockExamId" params={{ mockExamId: exam.id }}>
              <ActionLabel label={t('mock-exam.action')} />
            </Link>
          ) : (
            <Link to="/mock-exams">
              <ActionLabel label={t('mock-exam.action')} />
            </Link>
          )}
        </Button>
      }
    >
      {exam.status === 'pending' ? (
        <>
          <p className="text-base font-semibold">{exam.name}</p>
          <HomeCardNote>
            {t('mock-exam.details', {
              questions: exam.questionCount,
              minutes: exam.durationMinutes,
            })}
          </HomeCardNote>
        </>
      ) : exam.status === 'all-done' ? (
        <>
          <p className="text-base font-medium">{t('mock-exam.all-done')}</p>
          <HomeCardNote>
            {t('mock-exam.last-score', {
              name: exam.name,
              correct: exam.correct,
              total: exam.total,
            })}
          </HomeCardNote>
        </>
      ) : (
        <HomeCardNote>{t('mock-exam.none')}</HomeCardNote>
      )}
    </HomeCard>
  )
}
