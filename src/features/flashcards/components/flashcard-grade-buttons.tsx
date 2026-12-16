// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { FLASHCARD_GRADES } from '#/shared/lib/flashcard-review.lib'
import { cn } from '#/shared/lib/utils'
import { intervalLabel } from '../lib/flashcard-interval.lib'

// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type { FlashcardGradeButtonsProps } from '../types/flashcards-components.types'

/** A cor de cada botão, sempre com o nome escrito: a cor só reforça (§5.6). */
const GRADE_CLASSES: Record<FlashcardGrade, string> = {
  again: 'border-red-500/60 text-red-700 hover:bg-red-500/10 dark:text-red-300',
  hard: 'border-amber-500/60 text-amber-800 hover:bg-amber-500/10 dark:text-amber-300',
  good: 'border-emerald-600/60 text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-300',
  easy: 'border-sky-500/60 text-sky-800 hover:bg-sky-500/10 dark:text-sky-300',
}

/**
 * Os quatro botões (regras de Flashcards, §5.6): Errei, Difícil, Bom e Fácil,
 * cada um com o atalho e quando o card volta.
 */
export function FlashcardGradeButtons({ intervals, busy, onAnswer }: FlashcardGradeButtonsProps) {
  const { t } = useTranslation('flashcards')

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
      {FLASHCARD_GRADES.map((grade, index) => {
        const { unit, count } = intervalLabel(intervals[grade])
        const interval = t(`session.interval.${unit}`, { count })
        const name = t(`session.grades.${grade}`)
        return (
          <Button
            key={grade}
            type="button"
            variant="outline"
            className={cn('h-auto flex-col gap-0.5 py-2', GRADE_CLASSES[grade])}
            disabled={busy}
            aria-label={t('session.grade-label', { grade: name, interval })}
            onClick={() => onAnswer(grade)}
          >
            <span className="font-semibold">
              <span aria-hidden="true" className="text-muted-foreground mr-1 hidden sm:inline">
                {index + 1}
              </span>
              {name}
            </span>
            <span className="text-xs font-normal opacity-80">{interval}</span>
          </Button>
        )
      })}
    </div>
  )
}
