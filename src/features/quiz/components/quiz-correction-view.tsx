// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { cn } from '#/shared/lib/utils'
import { answerLabel } from '../lib/quiz-run.lib'

// Constants
import {
  CORRECT_BORDER_CLASS,
  CORRECT_ICON_CLASS,
  CORRECT_TEXT_CLASS,
  CORRECT_TINT_CLASS,
  WRONG_BORDER_CLASS,
  WRONG_ICON_CLASS,
  WRONG_TEXT_CLASS,
  WRONG_TINT_CLASS,
} from '#/shared/constants/answer-colors.constant'

// Types
import type { QuizCorrectionViewProps } from '../types/quiz-components.types'

/**
 * A correção de um item (regras de Quiz, §5.2): certo ou errado, a resposta
 * com o artigo, a dica e, no classificar, os gêmeos; no escolher, o trecho
 * da lei, a doutrina e o porquê das outras opções. Fecha com o histórico do
 * aluno no item. As cores são as validadas das alternativas e dos gráficos,
 * e o veredito tem ícone e texto (§5.8).
 */
export function QuizCorrectionView({ detail, correction }: QuizCorrectionViewProps) {
  const { t } = useTranslation('quiz')
  const answer = answerLabel(detail, correction.answer)
  const VerdictIcon = correction.correct ? CircleCheck : CircleX

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col gap-3 rounded-lg border-l-4 px-4 py-3 text-sm',
        correction.correct
          ? [CORRECT_BORDER_CLASS, CORRECT_TINT_CLASS]
          : [WRONG_BORDER_CLASS, WRONG_TINT_CLASS],
      )}
    >
      <p className="font-medium">
        <VerdictIcon
          aria-hidden="true"
          className={cn(
            'mr-1.5 inline size-4 align-[-0.125em]',
            correction.correct ? CORRECT_ICON_CLASS : WRONG_ICON_CLASS,
          )}
        />
        <span className={correction.correct ? CORRECT_TEXT_CLASS : WRONG_TEXT_CLASS}>
          {correction.correct
            ? t('correction.right')
            : t('correction.wrong', { given: answerLabel(detail, correction.given) })}
        </span>{' '}
        {correction.article
          ? t('correction.answer-article', { answer, article: correction.article })
          : t('correction.answer-plain', { answer })}
      </p>

      {correction.excerpts.map((excerpt, index) => (
        <blockquote key={index} className="border-primary/40 bg-muted/40 border-l-2 px-3 py-2">
          <RichText text={excerpt} />
        </blockquote>
      ))}

      {correction.doctrine && (
        <blockquote className="border-primary/40 bg-muted/40 flex flex-col gap-1 border-l-2 px-3 py-2">
          <Badge variant="outline" className="w-fit" title={t('correction.doctrine-title')}>
            {t('correction.doctrine')}
          </Badge>
          <RichText text={correction.doctrine} />
        </blockquote>
      )}

      {correction.hint && <RichText text={correction.hint} className="leading-relaxed" />}

      {correction.twins.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('correction.compare')}
          </h3>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {correction.twins.map((twin, index) => (
              <li key={index}>
                <strong>{answerLabel(detail, twin.answer)}</strong> ({twin.article}): {twin.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {correction.wrongOptions.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('correction.others')}
          </h3>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {correction.wrongOptions.map((other) => {
              const marked = other.option === correction.given
              return (
                <li key={other.option} className={cn(marked && ['rounded px-1', WRONG_TINT_CLASS])}>
                  <strong>{other.option}</strong>
                  {marked && (
                    <span className="text-muted-foreground"> ({t('correction.your-choice')})</span>
                  )}
                  : <RichText as="inline" text={other.reason} />
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <p className="text-muted-foreground text-xs">
        {t('correction.history', {
          count: correction.history.attempts,
          correct: correction.history.correctCount,
        })}
      </p>
    </div>
  )
}
