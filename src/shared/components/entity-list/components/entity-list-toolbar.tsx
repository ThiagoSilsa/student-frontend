// Types
import type { EntityListToolbarProps } from '../types/entity-list.types'

export function EntityListToolbar({ filters, toolbar }: EntityListToolbarProps) {
  if (!filters && !toolbar) {
    return null
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-3">{filters}</div>
      <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
    </div>
  )
}
