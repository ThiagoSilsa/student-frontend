// Icons
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react'

// Types
import type { EntityListPaginationViewProps } from '../types/entity-list.types'

// Constants
import { ENTITY_LIST_LIMIT_OPTIONS } from '../constants/entity-list.constants'

// Components
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/shared/components'
import { cn } from '#/shared/lib/utils'

export function EntityListPagination({
  total,
  limit,
  offset,
  onLimitChange,
  onOffsetChange,
  labels,
  disabled = false,
}: EntityListPaginationViewProps) {
  if (total === 0) {
    return null
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const isFirstPage = currentPage <= 1
  const isLastPage = currentPage >= totalPages

  const handleFirst = () => onOffsetChange(0)
  const handlePrevious = () => onOffsetChange(Math.max(0, offset - limit))
  const handleNext = () => onOffsetChange(Math.min((totalPages - 1) * limit, offset + limit))
  const handleLast = () => onOffsetChange((totalPages - 1) * limit)

  return (
    <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground text-sm">{labels.limit}</span>
        <Select
          value={String(limit)}
          onValueChange={(value) => onLimitChange(Number(value))}
          disabled={disabled}
        >
          <SelectTrigger className="w-21">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {ENTITY_LIST_LIMIT_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-end gap-1">
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={cn('h-9 w-9')}
          onClick={handleFirst}
          disabled={disabled || isFirstPage}
          aria-label={labels.first}
        >
          <ChevronsLeft />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={cn('h-9 w-9')}
          onClick={handlePrevious}
          disabled={disabled || isFirstPage}
          aria-label={labels.previous}
        >
          <ChevronLeft />
        </Button>
        <div className="text-muted-foreground px-2 text-sm">
          {currentPage}/{totalPages}
        </div>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={cn('h-9 w-9')}
          onClick={handleNext}
          disabled={disabled || isLastPage}
          aria-label={labels.next}
        >
          <ChevronRight />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={cn('h-9 w-9')}
          onClick={handleLast}
          disabled={disabled || isLastPage}
          aria-label={labels.last}
        >
          <ChevronsRight />
        </Button>
      </div>
    </div>
  )
}
