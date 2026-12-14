// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight, CircleCheck, CircleX, Loader2 } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { canAnswer } from '../lib/question-solver.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { ALTERNATIVE_LETTERS } from '#/shared/components/question-view'

// Types
import type { QuestionAnswerBarProps } from '../types/questions-components.types'

/**
 * Abaixo das alternativas: o "Responder", que só fica ativo com uma marcada;
 * depois, o resultado e a próxima questão (regras de Questões, §4.5).
 */
export function QuestionAnswerBar({
  state,
  isSending,
  hasNext,
  onAnswer,
  onNext,
}: QuestionAnswerBarProps) {
  const { t } = useTranslation('questions')
  const answered = state.answered

  if (!answered) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" disabled={!canAnswer(state) || isSending} onClick={onAnswer}>
          {isSending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
          {t('answer.submit')}
        </Button>
        {state.selected === null && (
          <span className="text-muted-foreground text-sm">{t('answer.pick-one')}</span>
        )}
      </div>
    )
  }

  const letter = ALTERNATIVE_LETTERS[answered.correction.correctIndex]
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p
        role="status"
        className={cn(
          'flex items-center gap-2 text-sm font-semibold',
          answered.correct
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-red-700 dark:text-red-400',
        )}
      >
        {answered.correct ? (
          <CircleCheck aria-hidden="true" className="size-5" />
        ) : (
          <CircleX aria-hidden="true" className="size-5" />
        )}
        {answered.correct ? t('answer.correct') : t('answer.wrong', { letter })}
      </p>
      {hasNext && (
        <Button type="button" variant="outline" onClick={onNext}>
          {t('answer.next')}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      )}
    </div>
  )
}
