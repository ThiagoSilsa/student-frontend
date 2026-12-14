// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'
import { QuestionLockedPanel } from './question-locked-panel'

// Lib
import { cn } from '#/shared/lib/utils'

// Constants
import { ALTERNATIVE_LETTERS } from '../constants/questions.constants'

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

      {correction.article && (
        <section className="flex flex-col gap-1">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('solution.article')}
          </h3>
          <p className="font-medium">{correction.article}</p>
        </section>
      )}

      {correction.excerpts.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('solution.excerpts')}
          </h3>
          {correction.excerpts.map((excerpt, index) => (
            <blockquote key={index} className="border-primary/40 bg-muted/40 border-l-2 px-3 py-2">
              <RichText text={excerpt} />
            </blockquote>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-1">
        <h3 className="text-muted-foreground text-xs font-medium uppercase">
          {t('solution.comment')}
        </h3>
        <RichText text={correction.comment} className="leading-relaxed" />
      </section>
    </div>
  )
}
