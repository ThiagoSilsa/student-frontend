// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { QuizOptionAppearance, QuizOptionsProps } from '../types/quiz-components.types'

/** O visual de cada aparência (regras de Quiz, §5.2). */
const APPEARANCE_CLASSES: Record<QuizOptionAppearance, string> = {
  idle: 'border-border hover:bg-accent/60',
  correct: 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500',
  wrong: 'border-red-500 bg-red-500/10 ring-1 ring-red-500',
  muted: 'border-border opacity-60',
}

/** A cor da tecla de cada aparência. */
const KEY_CLASSES: Record<QuizOptionAppearance, string> = {
  idle: 'border-border bg-muted',
  correct: 'border-emerald-500 bg-emerald-500 text-white',
  wrong: 'border-red-500 bg-red-500 text-white',
  muted: 'border-border bg-muted',
}

/**
 * Os botões de resposta da rodada (regras de Quiz, §5.2 e §5.4): as listas
 * (classificar), lado a lado, ou as opções (escolher), uma embaixo da outra,
 * cada um com a tecla. Clicar responde na hora.
 */
export function QuizOptions({
  options,
  layout,
  appearanceOf,
  disabled,
  onChoose,
}: QuizOptionsProps) {
  const { t } = useTranslation('quiz')

  return (
    <ul
      aria-label={t('run.options')}
      className={cn(
        'grid gap-2',
        layout === 'row' ? 'grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]' : '',
      )}
    >
      {options.map((option) => {
        const appearance = appearanceOf(option.value)
        return (
          <li key={option.value} className="flex">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChoose(option.value)}
              className={cn(
                'flex flex-1 items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                'disabled:cursor-default',
                APPEARANCE_CLASSES[appearance],
              )}
            >
              <kbd
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold',
                  KEY_CLASSES[appearance],
                )}
              >
                {option.key}
              </kbd>
              <span className="pt-0.5 leading-relaxed">{option.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
