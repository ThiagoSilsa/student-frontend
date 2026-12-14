// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Scissors } from 'lucide-react'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'

// Lib
import { alternativeAppearance } from '../lib/question-solver.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { ALTERNATIVE_DATA_ATTRIBUTE, ALTERNATIVE_LETTERS } from '../constants/questions.constants'

// Types
import type { AlternativeAppearance } from '../lib/question-solver.lib'
import type { QuestionAlternativesProps } from '../types/questions-components.types'

/** O visual de cada aparência (regras de Questões, §4.3 a §4.5). */
const APPEARANCE_CLASSES: Record<AlternativeAppearance, string> = {
  idle: 'border-border hover:bg-accent/60',
  selected: 'border-primary bg-primary/10 ring-1 ring-primary',
  cut: 'border-border text-muted-foreground line-through decoration-1 opacity-60',
  correct: 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500',
  wrong: 'border-red-500 bg-red-500/10 ring-1 ring-red-500',
}

/** A cor da letra de cada aparência. */
const LETTER_CLASSES: Record<AlternativeAppearance, string> = {
  idle: 'border-border',
  selected: 'border-primary bg-primary text-primary-foreground',
  cut: 'border-border',
  correct: 'border-emerald-500 bg-emerald-500 text-white',
  wrong: 'border-red-500 bg-red-500 text-white',
}

/** O que o leitor de tela ouve além da letra, por aparência. */
const STATE_LABEL: Partial<Record<AlternativeAppearance, string>> = {
  selected: 'alternatives.state-selected',
  cut: 'alternatives.state-cut',
  correct: 'alternatives.state-correct',
  wrong: 'alternatives.state-wrong',
}

/**
 * As alternativas da questão (regras de Questões, §4.3 a §4.5): clicar marca
 * e desmarca; a tesoura corta e desfaz o corte; depois de responder, a certa
 * fica verde e a escolhida errada, vermelha, e nada mais muda.
 */
export function QuestionAlternatives({
  question,
  state,
  disabled,
  onSelect,
  onCut,
}: QuestionAlternativesProps) {
  const { t } = useTranslation('questions')
  const locked = disabled || state.answered !== null

  return (
    <ol aria-label={t('alternatives.label')} className="flex flex-col gap-2">
      {question.alternatives.map((text, index) => {
        const letter = ALTERNATIVE_LETTERS[index]
        const appearance = alternativeAppearance(state, index)
        const isCut = state.cut.includes(index)
        const stateLabel = STATE_LABEL[appearance]
        return (
          <li key={index} className="flex items-start gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn('mt-1.5 size-8 shrink-0', isCut && 'text-primary')}
              aria-pressed={isCut}
              aria-label={t(isCut ? 'alternatives.uncut' : 'alternatives.cut', { letter })}
              title={t(isCut ? 'alternatives.uncut' : 'alternatives.cut', { letter })}
              disabled={locked}
              onClick={() => onCut(index)}
            >
              <Scissors aria-hidden="true" className="size-4" />
            </Button>
            <button
              type="button"
              aria-pressed={appearance === 'selected'}
              {...{ [ALTERNATIVE_DATA_ATTRIBUTE]: true }}
              disabled={locked || isCut}
              onClick={() => onSelect(index)}
              className={cn(
                'flex flex-1 items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                'disabled:cursor-default',
                APPEARANCE_CLASSES[appearance],
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                  LETTER_CLASSES[appearance],
                )}
              >
                <span className="sr-only">{t('alternatives.choose', { letter })}</span>
                <span aria-hidden="true">{letter}</span>
              </span>
              <RichText as="inline" text={text} className="pt-0.5 leading-relaxed" />
              {stateLabel && <span className="sr-only">, {t(stateLabel)}</span>}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
