// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { FiltersPanelGroupProps } from '../types/filters-panel.types'

/**
 * Um grupo de campos do painel de filtros, como "Onde" ou "Quem e quando".
 *
 * O título é opcional: a tela com poucos filtros não precisa dividi-los. O
 * `className` serve ao grupo que ocupa as duas colunas do painel
 * (`sm:col-span-2`), como o "Por onde chegou" de Contatos.
 */
export function FiltersPanelGroup({ title, className, children }: FiltersPanelGroupProps) {
  return (
    <div role="group" aria-label={title} className={cn('flex min-w-0 flex-col gap-3', className)}>
      {title && (
        <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
          {title}
        </p>
      )}
      {children}
    </div>
  )
}
