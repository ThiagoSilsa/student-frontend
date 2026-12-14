// Components
import { SortIndicator } from './sort-indicator'

// Lib
import { cn } from '#/shared/lib/utils'
import { resolveAriaSort } from '../lib/sort-cycle.lib'

// Types
import type { SortableHeaderProps } from '../types/sortable-header.types'

/**
 * Célula de cabeçalho de tabela, ordenável ou não.
 *
 * Concentra o que estava repetido entre as tabelas: a seta por direção, o
 * `aria-sort` da célula e a ativação por Enter/Espaço.
 *
 * O anel de foco fica em `focus-visible`, e não em `focus`: não aparece no
 * clique de mouse, mas continua guiando quem navega por teclado.
 *
 * Sem `onSort` a célula é um cabeçalho comum — não recebe foco, cursor nem
 * seta.
 *
 * @example
 * ```tsx
 * <SortableHeader
 *   direction={sort?.key === 'cost' ? sort.direction : null}
 *   onSort={() => toggle('cost')}
 *   align="right"
 * >
 *   Custo
 * </SortableHeader>
 * ```
 */
export function SortableHeader({
  children,
  direction = null,
  onSort,
  align = 'left',
  className,
  style,
  colSpan,
}: SortableHeaderProps) {
  const isSortable = typeof onSort === 'function'

  return (
    <th
      aria-sort={isSortable ? resolveAriaSort(direction) : undefined}
      tabIndex={isSortable ? 0 : undefined}
      role={isSortable ? 'columnheader button' : undefined}
      colSpan={colSpan}
      style={style}
      className={cn(
        isSortable &&
          'hover:text-foreground focus-visible:ring-ring cursor-pointer outline-none select-none focus-visible:ring-2',
        isSortable && direction !== null && 'text-foreground',
        className,
      )}
      onClick={isSortable ? onSort : undefined}
      onKeyDown={
        isSortable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSort(event)
              }
            }
          : undefined
      }
    >
      <div className={cn('flex items-center gap-1', align === 'right' && 'justify-end')}>
        {children}
        {isSortable ? (
          <span className="text-muted-foreground/50 inline-flex leading-none" aria-hidden="true">
            <SortIndicator direction={direction} />
          </span>
        ) : null}
      </div>
    </th>
  )
}
