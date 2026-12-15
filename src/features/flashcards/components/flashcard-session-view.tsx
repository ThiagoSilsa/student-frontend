// React
import { useCallback, useRef, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { ArrowLeft } from 'lucide-react'

// Hooks
import { useQuestionShortcuts } from '#/shared/components/question-view'
import { useFlashcardSession, useReviewFlashcard } from '../hooks/use-flashcards'

// Components
import { Button } from '#/shared/components/ui/button'
import { Progress } from '#/shared/components/ui/progress'
import { FlashcardStudyCard } from './flashcard-study-card'
import { FlashcardsError, FlashcardsSkeleton } from './flashcards-state'
import { SessionResult } from './session-result'

// Lib
import {
  SESSION_START,
  answerCard,
  flipCard,
  isSessionFinished,
  summarizeSession,
} from '../lib/flashcard-session.lib'
import { gradeOfShortcut, readFlashcardShortcut } from '../lib/flashcard-shortcuts.lib'

// Types
import type { QuestionShortcut } from '#/shared/components/question-view'
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type { SessionProgress } from '../lib/flashcard-session.lib'
import type { FlashcardSessionProps } from '../types/flashcards-components.types'
import type { NextIntervals, SessionCard } from '../types/flashcards.types'

/**
 * A sessão de estudo (regras de Flashcards, §5): a fila do começo, um card
 * por vez, virar e escolher um dos quatro botões, com atalhos, e o fim com
 * "Rever os que errei". A posição vive em ref também: um atalho pode chegar
 * antes de a tela se refazer.
 */
export function FlashcardSessionView({ courseId, mode, topicId }: FlashcardSessionProps) {
  const { t } = useTranslation('flashcards')
  const session = useFlashcardSession(courseId, mode, topicId)
  const review = useReviewFlashcard()

  // "Rever os que errei" troca a fila sem buscar de novo (§5.8).
  const [replay, setReplay] = useState<SessionCard[] | null>(null)
  // Os intervalos de cada card depois da revisão na sessão: na volta, o card
  // errado mostra os do estado novo, e não os da fila do começo (§5.8).
  const [latestIntervals, setLatestIntervals] = useState<ReadonlyMap<string, NextIntervals>>(
    () => new Map(),
  )
  const [progress, setProgressState] = useState<SessionProgress>(SESSION_START)
  const progressRef = useRef<SessionProgress>(SESSION_START)
  const pending = useRef(false)

  const cards = replay ?? session.data?.cards ?? []
  const cardsRef = useRef<SessionCard[]>(cards)
  cardsRef.current = cards

  const setProgress = useCallback((next: SessionProgress) => {
    progressRef.current = next
    setProgressState(next)
  }, [])

  const flip = useCallback(() => setProgress(flipCard(progressRef.current)), [setProgress])

  const answer = useCallback(
    (grade: FlashcardGrade) => {
      const current = cardsRef.current[progressRef.current.index]
      if (!current || !progressRef.current.flipped || pending.current) return
      pending.current = true
      review.mutate(
        { flashcardId: current.id, grade },
        {
          onSuccess: (result) => {
            setLatestIntervals((map) => new Map(map).set(current.id, result.nextIntervals))
            setProgress(answerCard(progressRef.current, { cardId: current.id, grade }))
          },
          onSettled: () => {
            pending.current = false
          },
        },
      )
    },
    [review, setProgress],
  )

  const finished = session.data !== undefined && isSessionFinished(progress, cards.length)
  const current = cards[progress.index]

  useQuestionShortcuts(
    current !== undefined,
    (shortcut: QuestionShortcut) => {
      if (shortcut.kind === 'enter') {
        if (!progressRef.current.flipped) flip()
        return
      }
      if (shortcut.kind !== 'select') return
      const grade = gradeOfShortcut(shortcut.index)
      if (grade) answer(grade)
    },
    readFlashcardShortcut,
  )

  const summary = summarizeSession(progress.answers)

  const reviewMissed = () => {
    const missed = new Set(summary.missedIds)
    setReplay(cards.filter((card) => missed.has(card.id)))
    setProgress(SESSION_START)
  }

  const label =
    mode === 'today'
      ? t('session.label-today')
      : `${t('session.label-topic')}: ${session.data?.cards[0]?.topicName ?? ''}`

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/flashcards" search={{}}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {finished || cards.length === 0 ? t('session.back-to-deck') : t('session.end')}
          </Link>
        </Button>
        {current && (
          <span className="text-muted-foreground text-sm tabular-nums">
            {t('session.position', { current: progress.index + 1, total: cards.length })}
          </span>
        )}
      </div>

      {session.isError ? (
        <FlashcardsError onRetry={() => void session.refetch()} />
      ) : !session.data ? (
        <FlashcardsSkeleton />
      ) : cards.length === 0 ? (
        <div className="bg-card flex flex-col items-center gap-3 rounded-2xl border px-5 py-12 text-center">
          <p className="font-medium">{t('session.nothing')}</p>
          <p className="text-muted-foreground text-sm">
            {mode === 'today' ? t('session.nothing-today') : t('session.nothing-topic')}
          </p>
          <Button asChild variant="outline">
            <Link to="/flashcards" search={{}}>
              {t('session.back-to-deck')}
            </Link>
          </Button>
        </div>
      ) : finished ? (
        <SessionResult
          counts={summary.counts}
          missed={summary.missedIds.length}
          onReviewMissed={reviewMissed}
        />
      ) : current ? (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{label}</p>
            <Progress
              value={(progress.index / cards.length) * 100}
              aria-label={t('session.progress')}
            />
          </div>
          <FlashcardStudyCard
            key={`${replay ? 'replay' : 'first'}-${progress.index}`}
            card={current}
            intervals={latestIntervals.get(current.id) ?? current.nextIntervals}
            flipped={progress.flipped}
            busy={review.isPending}
            onFlip={flip}
            onAnswer={answer}
          />
          <p className="text-muted-foreground hidden text-center text-xs sm:block">
            {t('session.shortcuts')}
          </p>
        </>
      ) : null}
    </div>
  )
}
