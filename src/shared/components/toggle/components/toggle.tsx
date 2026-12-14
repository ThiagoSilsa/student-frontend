// Types
import type { ToggleProps } from '../types/toggle.types'

// Components
import { ToggleGroup, ToggleGroupItem } from '#/shared/components/ui/toggle-group'
import { cn } from '#/shared/lib/utils'

/**
 * Componente generico de toggle single-select.
 *
 * Suporta items com label, icone opcional e disabled.
 * Nao possui estado interno — o estado e gerenciado pelo consumidor.
 * Nao faz requisicoes nem conhece regras de negocio.
 *
 * @example
 * // Texto puro (como UnitStatusFilter)
 * <Toggle
 *   items={[
 *     { id: 'all', label: t('filters.status.all') },
 *     { id: 'active', label: t('filters.status.active') },
 *     { id: 'inactive', label: t('filters.status.inactive') },
 *   ]}
 *   value={statusValue}
 *   onChange={handleStatusChange}
 * />
 *
 * @example
 * // Com icones (como SubPageMenu)
 * <Toggle
 *   items={[
 *     { id: 'interest-items', label: t('detail.menu.interestItems'), icon: <BiCategory /> },
 *     { id: 'settings', label: t('detail.menu.settings'), icon: <GoGear /> },
 *   ]}
 *   value={activePage}
 *   onChange={setActivePage}
 * />
 */
export function Toggle<T extends string>({
  items,
  value,
  onChange,
  className,
  ariaLabel,
}: ToggleProps<T>) {
  return (
    <ToggleGroup
      type="single"
      aria-label={ariaLabel}
      className={cn('gap-1', className)}
      value={value}
      onValueChange={(next) => {
        if (next) {
          onChange(next as T)
        }
      }}
    >
      {items.map((item) => (
        <ToggleGroupItem key={item.id} value={item.id} disabled={item.disabled}>
          {item.icon ? (
            <span className="flex items-center gap-1.5">
              {item.icon}
              {item.label}
            </span>
          ) : (
            item.label
          )}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
