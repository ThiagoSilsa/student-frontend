// React
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { ArrowLeft } from 'lucide-react'

// Hooks
import { useQuestionShortcuts } from '#/shared/components/question-view'
import { useFlashcardSession, useReviewFlashcard } from '../hooks/use-flashcards'
import { useFlashcardsSearch } from '../hooks/use-flashcards-search'

// Components
import { Button } from '#/shared/components/ui/button'
import { Progress } from '#/shared/components/ui/progress'
import { FlashcardStudyCard } from './flashcard-study-card'
import { FlashcardsError, FlashcardsSkeleton } from './flashcards-state'
import { ReturningNotice } from './returning-notice'
import { SessionResult } from './session-result'
import { SessionWaiting } from './session-waiting'

// Lib
import {
  answerCard,
  flipCard,
  isSessionFinished,
  isSessionWaiting,
  nextReturnAt,
  releaseDueCards,
  startSession,
  stopWaiting,
  summarizeSession,
  upcomingReturns,
} from '../lib/flashcard-session.lib'
import { gradeOfShortcut, readFlashcardShortcut } from '../lib/flashcard-shortcuts.lib'

// Types
import type { QuestionShortcut } from '#/shared/components/question-view'
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type { SessionProgress } from '../lib/flashcard-session.lib'
import type { FlashcardSessionProps } from '../types/flashcards-components.types'
import type { NextIntervals, SessionCard } from '../types/flashcards.types'

/** A sessão sem fila: antes de a fila chegar. */
const EMPTY_SESSION = startSession([])

/** Folga depois do vencimento, para o relógio não chegar um pouco antes. */
const RELEASE_DELAY_MS = 250

/**
 * A sessão de estudo (regras de Flashcards, §5): a fila do começo, um card
 * por vez, virar e escolher um dos quatro botões, com atalhos, o card que
 * volta em minutos (§5.9) e o fim com "Rever os que errei". A posição vive em
 * ref também: um atalho pode chegar antes de a tela se refazer.
 */
export function FlashcardSessionView({ courseId, mode, topicId }: FlashcardSessionProps) {
  const { t } = useTranslation('flashcards')
  const session = useFlashcardSession(courseId, mode, topicId)
  const { open } = useFlashcardsSearch()
  const review = useReviewFlashcard()

  // Os intervalos de cada card depois da revisão na sessão: na volta, o card
  // mostra os do estado novo, e não os da fila do começo (§5.8 e §5.9).
  const [latestIntervals, setLatestIntervals] = useState<ReadonlyMap<string, NextIntervals>>(
    () => new Map(),
  )
  // A fila nasce da sessão que chegou; "Rever os que errei" põe outra (§5.8).
  const [started, setStarted] = useState<SessionProgress | null>(null)
  const progress =
    started ??
    (session.data ? startSession(session.data.cards.map((card) => card.id)) : EMPTY_SESSION)
  const progressRef = useRef<SessionProgress>(progress)
  progressRef.current = progress
  const pending = useRef(false)

  const cardsById = useMemo(
    () => new Map<string, SessionCard>((session.data?.cards ?? []).map((card) => [card.id, card])),
    [session.data],
  )
  const total = session.data?.cards.length ?? 0

  const setProgress = useCallback((next: SessionProgress) => {
    progressRef.current = next
    setStarted(next)
  }, [])

  const currentOf = useCallback(
    (at: SessionProgress) => cardsById.get(at.queue[at.index] ?? ''),
    [cardsById],
  )

  const flip = useCallback(() => setProgress(flipCard(progressRef.current)), [setProgress])

  const answer = useCallback(
    (grade: FlashcardGrade) => {
      const current = currentOf(progressRef.current)
      if (!current || !progressRef.current.flipped || pending.current) return
      pending.current = true
      review.mutate(
        { flashcardId: current.id, grade },
        {
          onSuccess: (result) => {
            setLatestIntervals((map) => new Map(map).set(current.id, result.nextIntervals))
            // §5.9: o card que volta em minutos espera fora da fila.
            const returnAt = result.interval.unit === 'minutes' ? result.dueAt : null
            setProgress(
              answerCard(progressRef.current, { cardId: current.id, grade }, returnAt, new Date()),
            )
          },
          onSettled: () => {
            pending.current = false
          },
        },
      )
    },
    [currentOf, review, setProgress],
  )

  const waiting = isSessionWaiting(progress)
  const returningAt = nextReturnAt(progress)
  const waitingUntil = waiting ? returningAt : null
  // O relógio do aviso (§5.9): anda quando um card vence, para o aviso tirá-lo.
  const [clock, setClock] = useState(() => Date.now())
  const returns = upcomingReturns(progress, clock)
  // §5.9: no fim da fila, a sessão continua sozinha quando o card vence; com
  // card na tela, o aviso se atualiza. Se a hora chegou e nada venceu (o
  // relógio do sistema voltou), o relógio anda e o efeito arma de novo.
  useEffect(() => {
    if (returningAt === null) return
    const wait = Date.parse(returningAt) - Date.now()
    if (!waiting && wait <= 0) return
    const timer = window.setTimeout(
      () => {
        const released = waiting
          ? releaseDueCards(progressRef.current, new Date())
          : progressRef.current
        if (released !== progressRef.current) setProgress(released)
        setClock(Date.now())
      },
      Math.max(0, wait) + RELEASE_DELAY_MS,
    )
    return () => window.clearTimeout(timer)
  }, [returningAt, waiting, clock, setProgress])

  const finished = session.data !== undefined && isSessionFinished(progress)
  const current = currentOf(progress)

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

  // §5.8: os errados, na ordem da fila do começo e sem repetir.
  const reviewMissed = () => {
    const missed = new Set(summary.missedIds)
    setProgress(
      startSession((session.data?.cards ?? []).map(({ id }) => id).filter((id) => missed.has(id))),
    )
  }

  const label =
    mode === 'today'
      ? t('session.label-today')
      : `${t('session.label-topic')}: ${session.data?.cards[0]?.topicName ?? ''}`

  // §2.4: a volta ao baralho leva o assunto e as disciplinas que estavam abertas.
  const deckSearch = { ...(topicId ? { topicId } : {}), ...(open ? { open } : {}) }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/flashcards" search={deckSearch}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {finished || total === 0 ? t('session.back-to-deck') : t('session.end')}
          </Link>
        </Button>
        {current && (
          <span className="text-muted-foreground text-sm tabular-nums">
            {t('session.position', { current: progress.index + 1, total: progress.queue.length })}
          </span>
        )}
      </div>

      {session.isError ? (
        <FlashcardsError onRetry={() => void session.refetch()} />
      ) : !session.data ? (
        <FlashcardsSkeleton />
      ) : total === 0 ? (
        <div className="bg-card flex flex-col items-center gap-3 rounded-2xl border px-5 py-12 text-center">
          <p className="font-medium">{t('session.nothing')}</p>
          <p className="text-muted-foreground text-sm">
            {mode === 'today' ? t('session.nothing-today') : t('session.nothing-topic')}
          </p>
          <Button asChild variant="outline">
            <Link to="/flashcards" search={deckSearch}>
              {t('session.back-to-deck')}
            </Link>
          </Button>
        </div>
      ) : waiting && waitingUntil ? (
        <SessionWaiting
          count={progress.returning.length}
          nextAt={waitingUntil}
          onStop={() => setProgress(stopWaiting(progressRef.current))}
        />
      ) : finished ? (
        <SessionResult
          counts={summary.counts}
          missed={summary.missedIds.length}
          onReviewMissed={reviewMissed}
          deckSearch={deckSearch}
        />
      ) : current ? (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{label}</p>
            <Progress
              value={(progress.index / progress.queue.length) * 100}
              aria-label={t('session.progress')}
            />
            <ReturningNotice count={returns.count} nextAt={returns.nextAt} />
          </div>
          <FlashcardStudyCard
            key={`${progress.answers.length}-${progress.index}`}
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
