import { ChevronDownIcon } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils.ts'

// Hooks
import { useInfiniteSelectContext } from '../hooks/use-infinite-select-context'

// Types
import type { InfiniteSelectTriggerProps } from '../types/infinite-select.types'

export function InfiniteSelectTrigger({
  className,
  children,
  ...props
}: InfiniteSelectTriggerProps) {
  const { open, onOpenChange, triggerRef } = useInfiniteSelectContext()

  return (
    <button
      ref={triggerRef}
      type="button"
      data-slot="select-trigger"
      data-state={open ? 'open' : 'closed'}
      onClick={() => onOpenChange(!open)}
      aria-haspopup="listbox"
      aria-expanded={open}
      className={cn(
        'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-4',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon
        className={cn('size-4 opacity-50 transition-transform duration-200', open && 'rotate-180')}
      />
    </button>
  )
}
