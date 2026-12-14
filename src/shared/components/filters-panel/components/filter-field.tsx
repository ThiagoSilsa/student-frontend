// Types
import type { FilterFieldProps } from '../types/filters-panel.types'

/**
 * Um campo do painel de filtros: o rótulo em cima e o controle embaixo, na
 * largura do grupo.
 *
 * O rótulo existe porque, no painel, o controle mostra o valor ("Todas as
 * campanhas") e não o nome do filtro — e é pelo nome que se procura.
 */
export function FilterField({ label, children }: FilterFieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      {children}
    </div>
  )
}
