import { CheckIcon } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils.ts'

// Hooks
import { useInfiniteSelectContext } from '../hooks/use-infinite-select-context'

// Types
import type { InfiniteSelectItemProps } from '../types/infinite-select.types'

export function InfiniteSelectItem({
  value,
  children,
  className,
  disabled,
}: InfiniteSelectItemProps) {
  const { value: selectedValue, onValueChange, onOpenChange } = useInfiniteSelectContext()
  const isSelected = selectedValue === value

  function handleClick() {
    if (disabled) return
    onValueChange(value)
    onOpenChange(false)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (disabled) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onValueChange(value)
      onOpenChange(false)
    }
  }

  return (
    <div
      role="option"
      aria-selected={isSelected}
      data-slot="select-item"
      data-state={isSelected ? 'checked' : 'unchecked'}
      data-disabled={disabled ? '' : undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        isSelected && 'bg-accent text-accent-foreground',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <span className="flex-1 truncate">{children}</span>
      {isSelected && (
        <span
          data-slot="select-item-indicator"
          className="absolute right-2 flex size-3.5 items-center justify-center"
        >
          <CheckIcon className="size-4" />
        </span>
      )}
    </div>
  )
}
