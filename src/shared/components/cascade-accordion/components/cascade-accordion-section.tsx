// Icons
import { Check, ChevronDown } from 'lucide-react'

// Libs
import { cn } from '#/shared/lib/utils'

// Primitivos (import direto: este componente vive dentro de shared/components,
// importar do barrel criaria ciclo)
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/shared/components/ui/collapsible'

// Types
import type { CascadeAccordionSectionProps } from '../types/cascade-accordion.types'

/**
 * Etapa recolhível de um formulário/assistente em cascata: um passo numerado que
 * vira check quando concluído, com uma etapa aberta por vez. Reduz a sobrecarga
 * de ver todos os campos de uma vez e deixa claro o que ainda falta. Etapas
 * concluídas continuam clicáveis (a configuração/edição é revisitada).
 *
 * `variant='card'` (padrão) envolve cada etapa num container com borda (modais);
 * `variant='plain'` deixa inline, sem borda (assistentes de configuração).
 */
export function CascadeAccordionSection({
  index,
  title,
  titleBadge,
  description,
  required,
  collapsedSummary,
  status,
  isOpen,
  onToggle,
  variant = 'card',
  children,
}: CascadeAccordionSectionProps) {
  const isDone = status === 'done'
  const isCard = variant === 'card'

  // Recolhida com resumo → mostra o resumo (truncado); senão, o hint fixo.
  const showSummary = !isOpen && !!collapsedSummary
  const subline = showSummary ? collapsedSummary : description

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={onToggle}
      className={cn(isCard && 'border-border/60 bg-card rounded-lg border')}
    >
      <CollapsibleTrigger
        className={cn(
          'group flex w-full cursor-pointer gap-3 text-left',
          isCard ? 'items-center px-4 py-3' : 'items-start py-2.5',
        )}
      >
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors',
            !isCard && 'mt-0.5',
            isDone && 'bg-emerald-500 text-white',
            status === 'current' && 'bg-primary text-primary-foreground',
            status === 'pending' && 'bg-muted text-muted-foreground',
          )}
          aria-hidden="true"
        >
          {isDone ? <Check className="size-3.5" /> : index}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              'block text-sm font-medium',
              titleBadge && 'flex flex-wrap items-center gap-2',
              !isCard && status === 'pending' && 'text-muted-foreground',
            )}
          >
            {title}
            {required ? <span className="text-destructive"> *</span> : null}
            {titleBadge}
          </span>
          {subline && (
            <span
              className={cn(
                'text-muted-foreground mt-0.5 block text-[11px]',
                showSummary && 'truncate',
              )}
            >
              {subline}
            </span>
          )}
        </span>

        <ChevronDown
          className={cn(
            'text-muted-foreground size-4 shrink-0 transition-transform',
            !isCard && 'mt-1',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div
          className={cn(
            isCard ? 'border-border/60 space-y-4 border-t px-4 py-4' : 'space-y-3 pt-1 pb-3 pl-9',
          )}
        >
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
