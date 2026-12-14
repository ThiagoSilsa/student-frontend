// Primitivo (import direto para evitar ciclo com o barrel)
import { Progress } from '#/shared/components/ui/progress'

// Types
import type { CascadeAccordionProgressProps } from '../types/cascade-accordion.types'

/**
 * Barra de progresso de um formulário/assistente em cascata: contador textual
 * (`label` + `done/total`) sobre uma barra proporcional às etapas concluídas.
 */
export function CascadeAccordionProgress({ done, total, label }: CascadeAccordionProgressProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-[11px]">{label}</span>
        <span className="text-muted-foreground text-[11px] tabular-nums">
          {done}/{total}
        </span>
      </div>
      <Progress
        value={total > 0 ? (done / total) * 100 : 0}
        className="h-1.5 bg-emerald-500/20 [&>[data-slot=progress-indicator]]:bg-emerald-500"
      />
    </div>
  )
}
