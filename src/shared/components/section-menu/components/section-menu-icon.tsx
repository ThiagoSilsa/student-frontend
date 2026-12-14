// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { SectionMenuItem } from '../types/section-menu.types'

/** O ícone de um item do menu. */
export function SectionMenuIcon({
  item,
  className,
}: {
  item: SectionMenuItem
  className?: string
}) {
  const Icon = item.icon
  return Icon ? <Icon aria-hidden className={cn('size-4 shrink-0', className)} /> : null
}
