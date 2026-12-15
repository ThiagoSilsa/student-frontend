// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check, CircleCheck, CircleX, Scissors } from 'lucide-react'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'

// Lib
import { cn } from '#/shared/lib/utils'

// Constants
import {
  ALTERNATIVE_DATA_ATTRIBUTE,
  ALTERNATIVE_LETTERS,
} from '../constants/question-view.constants'
import { CORRECT_ICON_CLASS, WRONG_ICON_CLASS } from '#/shared/constants/answer-colors.constant'

// Types
import type { AlternativeAppearance, AlternativeListProps } from '../types/question-view.types'

/**
 * O visual de cada aparência (regras de Questões, §4.3 a §4.5 e §4.16). O
 * verde e o vermelho são os validados para daltonismo (regras de Desempenho,
 * §4.13), com ícone ao lado.
 */
const APPEARANCE_CLASSES: Record<AlternativeAppearance, string> = {
  idle: 'border-border enabled:hover:border-primary/50 enabled:hover:bg-accent/60 focus-visible:border-primary/50',
  selected: 'border-primary bg-primary/10 ring-1 ring-primary',
  cut: 'border-border text-muted-foreground opacity-45 grayscale',
  correct: 'border-emerald-600 bg-emerald-600/10 ring-1 ring-emerald-600',
  wrong:
    'border-red-800 bg-red-800/10 ring-1 ring-red-800 dark:border-red-700 dark:bg-red-700/15 dark:ring-red-700',
}

/** A bolinha da letra de cada aparência: cheia ao marcar e na correção, tracejada no corte. */
const LETTER_CLASSES: Record<AlternativeAppearance, string> = {
  idle: 'border-border group-enabled:group-hover:border-primary group-enabled:group-hover:text-primary group-focus-visible:border-primary group-focus-visible:text-primary',
  selected: 'border-primary bg-primary text-primary-foreground',
  cut: 'border-dashed border-muted-foreground line-through',
  correct: 'border-emerald-700 bg-emerald-700 text-white',
  wrong: 'border-red-800 bg-red-800 text-white dark:border-red-700 dark:bg-red-700',
}

/** O efeito que toca uma vez quando a alternativa chega à aparência (§4.16). */
const ENTER_EFFECT: Partial<Record<AlternativeAppearance, string>> = {
  correct: 'alternative-glow',
  wrong: 'alternative-shake',
}

/** O ícone à direita de cada aparência, e a cor dele. */
const STATE_ICON = {
  selected: { icon: Check, className: 'text-primary' },
  correct: { icon: CircleCheck, className: CORRECT_ICON_CLASS },
  wrong: { icon: CircleX, className: WRONG_ICON_CLASS },
} as const

/** A transição de todas as trocas de estado; sem ela com menos movimento (§4.16). */
const TRANSITION =
  'transition-[color,background-color,border-color,box-shadow,opacity,filter,transform] duration-200 ease-out motion-reduce:transition-none'

/** O que o leitor de tela ouve além da letra, por aparência. */
const STATE_LABEL: Partial<Record<AlternativeAppearance, string>> = {
  selected: 'alternatives.state-selected',
  cut: 'alternatives.state-cut',
  correct: 'alternatives.state-correct',
  wrong: 'alternatives.state-wrong',
}

/**
 * As alternativas de uma questão, com a tesoura de cortar (regras de
 * Questões, §4.3, §4.4 e §4.16; regras de Simulados, §4.2). Quem usa decide a
 * aparência de cada uma: marcada, cortada, certa ou errada. Cada troca tem um
 * efeito (o realce, o ícone que entra, o risco, o brilho e o tremor), e nada
 * se move com a preferência por menos movimento (`src/styles/interaction.css`).
 */
export function AlternativeList({
  alternatives,
  appearanceOf,
  letters,
  cut,
  locked,
  onSelect,
  onCut,
}: AlternativeListProps) {
  const { t } = useTranslation('questionView')
  const appearances = alternatives.map((_, index) => appearanceOf(index))
  // Corrigida: a certa e a errada marcada aparecem, e as outras esmaecem um pouco (§4.16).
  const answered = appearances.some((item) => item === 'correct' || item === 'wrong')

  // §4.16: os efeitos tocam na troca de estado, e não ao abrir a questão já
  // corrigida (a revisão do simulado, a volta a uma página).
  // A última troca: cada alternativa que mudou de aparência desde a vista
  // anterior toca o efeito. Outra questão (outras alternativas) começa sem
  // efeito, e a troca seguinte substitui a anterior.
  const key = appearances.join()
  const [seen, setSeen] = useState({ alternatives, key, appearances, moved: [] as boolean[] })
  if (seen.alternatives !== alternatives) {
    setSeen({ alternatives, key, appearances, moved: [] })
  } else if (seen.key !== key) {
    setSeen({
      alternatives,
      key,
      appearances,
      moved: appearances.map((item, index) => item !== seen.appearances[index]),
    })
  }
  const changed = (index: number) =>
    seen.alternatives === alternatives && seen.moved[index] === true

  return (
    <ol aria-label={t('alternatives.label')} className="flex flex-col gap-2">
      {alternatives.map((text, index) => {
        const letter = letters?.[index] ?? ALTERNATIVE_LETTERS[index] ?? String(index + 1)
        const appearance = appearances[index]
        const isCut = cut.includes(index)
        const stateLabel = STATE_LABEL[appearance]
        const stateIcon =
          appearance in STATE_ICON ? STATE_ICON[appearance as keyof typeof STATE_ICON] : null
        const animate = changed(index)
        return (
          <li key={index} className="flex items-start gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'mt-1.5 size-8 shrink-0 [&_svg]:transition-transform [&_svg]:duration-200 motion-reduce:[&_svg]:transition-none',
                isCut && 'bg-primary/10 text-primary [&_svg]:-rotate-12',
              )}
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
              data-appearance={appearance}
              {...{ [ALTERNATIVE_DATA_ATTRIBUTE]: true }}
              disabled={locked || isCut}
              onClick={() => onSelect(index)}
              className={cn(
                'group flex flex-1 items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm',
                TRANSITION,
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                'motion-safe:enabled:active:scale-[0.98]',
                'disabled:cursor-default',
                APPEARANCE_CLASSES[appearance],
                answered && appearance === 'idle' && 'opacity-70',
                animate && ENTER_EFFECT[appearance],
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                  TRANSITION,
                  LETTER_CLASSES[appearance],
                )}
              >
                <span className="sr-only">{t('alternatives.choose', { letter })}</span>
                <span aria-hidden="true">{letter}</span>
              </span>
              <span className="min-w-0 flex-1 pt-0.5 leading-relaxed">
                {/* §4.16: o risco do corte atravessa o texto da esquerda para a direita. */}
                <span className="alternative-strike" data-cut={isCut}>
                  <RichText as="inline" text={text} />
                </span>
              </span>
              {stateIcon && (
                <stateIcon.icon
                  aria-hidden="true"
                  data-testid="alternative-state-icon"
                  className={cn(
                    'mt-1 size-4 shrink-0',
                    stateIcon.className,
                    animate && 'alternative-pop',
                  )}
                />
              )}
              {stateLabel && <span className="sr-only">, {t(stateLabel)}</span>}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
