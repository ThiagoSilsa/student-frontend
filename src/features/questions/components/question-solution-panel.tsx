// i18n
import { useTranslation } from 'react-i18next'

// Components
import { ALTERNATIVE_LETTERS, QuestionCorrection } from '#/shared/components/question-view'
import { QuestionLockedPanel } from './question-locked-panel'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { QuestionSolutionPanelProps } from '../types/questions-components.types'

/**
 * A aba Gabarito (regras de Questões, §5): o resultado, a letra certa, o
 * artigo, os trechos e o comentário, só depois de responder.
 */
export function QuestionSolutionPanel({ state }: QuestionSolutionPanelProps) {
  const { t } = useTranslation('questions')
  const answered = state.answered

  if (!answered) return <QuestionLockedPanel message={t('solution.locked')} />

  const { correction } = answered
  const letter = ALTERNATIVE_LETTERS[correction.correctIndex]
  return (
    <div className="flex flex-col gap-4 py-2 text-sm">
      <p
        className={cn(
          'font-semibold',
          answered.correct
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-red-700 dark:text-red-400',
        )}
      >
        {t(answered.correct ? 'solution.result-correct' : 'solution.result-wrong', { letter })}
      </p>
      <QuestionCorrection
        article={correction.article}
        excerpts={correction.excerpts}
        comment={correction.comment}
        summaries={correction.summaries}
      />
    </div>
  )
}
