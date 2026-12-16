// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components and constants
import { ALTERNATIVE_LETTERS, AnswerSubmitBar } from '#/shared/components/question-view'

// Lib
import { canAnswer } from '../lib/question-solver.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { QuestionAnswerBarProps } from '../types/questions-components.types'

/**
 * Abaixo das alternativas: o "Responder", que só fica ativo com uma marcada;
 * depois, o resultado (regras de Questões, §4.5). A próxima questão está logo
 * abaixo, na mesma página (§4.10).
 */
export function QuestionAnswerBar({ state, isSending, onAnswer }: QuestionAnswerBarProps) {
  const { t } = useTranslation('questions')
  const answered = state.answered

  if (!answered) {
    return (
      <AnswerSubmitBar
        canSubmit={canAnswer(state)}
        isSending={isSending}
        needsChoice={state.selected === null}
        onSubmit={onAnswer}
      />
    )
  }

  const letter = ALTERNATIVE_LETTERS[answered.correction.correctIndex]
  return (
    <div className="flex flex-wrap items-center gap-3">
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
    </div>
  )
}
