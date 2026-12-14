// Icons
import { Check } from 'lucide-react'

// Libs
import { cn } from '#/shared/lib/utils'

// Types
import type { WizardStepperProps } from '../types/wizard-stepper.types'

/**
 * O indicador dos passos de um assistente: o atual em destaque, os já feitos
 * com o visto e os seguintes apagados, ligados por um traço.
 *
 * Os rótulos chegam traduzidos: o componente não conhece o assistente.
 */
export function WizardStepper<TKey extends string>({
  steps,
  current,
  ariaLabel,
}: WizardStepperProps<TKey>) {
  const currentIndex = steps.findIndex((step) => step.key === current)

  return (
    <ol aria-label={ariaLabel} className="flex items-center gap-2">
      {steps.map((step, index) => {
        const done = index < currentIndex
        const active = index === currentIndex
        const last = index === steps.length - 1

        return (
          <li
            key={step.key}
            aria-current={active ? 'step' : undefined}
            className={cn('flex items-center gap-2', !last && 'flex-1')}
          >
            <span
              aria-hidden
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold',
                done || active
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {done ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                'text-sm whitespace-nowrap',
                active ? 'text-foreground font-semibold' : 'text-muted-foreground',
              )}
            >
              {step.label}
            </span>
            {/* O traço liga um passo ao seguinte: depois do último não há o que ligar. */}
            {!last && <span aria-hidden className="bg-border h-px flex-1" />}
          </li>
        )
      })}
    </ol>
  )
}
