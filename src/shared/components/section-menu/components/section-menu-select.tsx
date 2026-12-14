// Components
import { SectionMenuIcon } from './section-menu-icon'
import { SectionMenuStatusDot } from './section-menu-status-dot'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { SectionMenuItem, SectionMenuProps } from '../types/section-menu.types'

// Shared components
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '#/shared/components/ui/select'

/**
 * O menu em tela estreita: um seletor agrupado acima do conteúdo, no lugar da
 * lista ao lado, que empurraria o conteúdo para baixo de todos os itens.
 */
export function SectionMenuSelect<TItem extends SectionMenuItem>({
  groups,
  activeKey,
  onSelect,
  labels,
  className,
}: SectionMenuProps<TItem>) {
  return (
    <Select
      value={activeKey}
      onValueChange={(key) => {
        const item = groups.flatMap((group) => group.items).find((entry) => entry.key === key)
        if (item) onSelect(item)
      }}
    >
      <SelectTrigger aria-label={labels.select} className={cn('w-full', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {groups.map((group) => (
          <SelectGroup key={group.key}>
            <SelectLabel>{group.label}</SelectLabel>
            {group.items.map((item) => (
              <SelectItem key={item.key} value={item.key}>
                <SectionMenuIcon item={item} className="text-muted-foreground" />
                {item.count === undefined ? item.label : `${item.label} (${item.count})`}
                {item.status && (
                  <>
                    <SectionMenuStatusDot status={item.status} />
                    <span className="sr-only">({item.status.label})</span>
                  </>
                )}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
