// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight, FileCheck2, GalleryVerticalEnd, NotebookPen, Trophy } from 'lucide-react'

// Components
import { HomeCard, HomeCardNote, HomeCardNumber } from './home-card'
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { formatReturnTime } from '#/shared/lib/flashcard-return.lib'

// Types
import type { HomeNextMockExam, HomeSummary } from '../types/home.types'

type FlashcardsCardProps = { flashcards: NonNullable<HomeSummary['flashcards']> }
type ErrorNotebookCardProps = { notebook: HomeSummary['errorNotebook'] }
type RankingCardProps = { ranking: NonNullable<HomeSummary['ranking']> }
type MockExamCardProps = { exam: HomeNextMockExam }

/** O botão do pé de um card: o rótulo e a seta. */
function ActionLabel({ label }: { label: string }) {
  return (
    <>
      {label}
      <ArrowRight aria-hidden="true" />
    </>
  )
}

/** Flashcards do dia (§5). */
export function FlashcardsCard({ flashcards }: FlashcardsCardProps) {
  const { t, i18n } = useTranslation('home')
  const { dueToday, reviewToday, newToday, reviewedToday, deckSize, returningCount, nextReturnAt } =
    flashcards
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
export function ErrorNotebookCard({ notebook }: ErrorNotebookCardProps) {
  const { t, i18n } = useTranslation('home')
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
export function RankingCard({ ranking }: RankingCardProps) {
  const { t } = useTranslation('home')
  const { position, total, correct, gapToNext } = ranking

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
export function MockExamCard({ exam }: MockExamCardProps) {
  const { t } = useTranslation('home')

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
