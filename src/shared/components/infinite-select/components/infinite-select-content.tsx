import * as React from 'react'

// Lib
import { cn } from '#/shared/lib/utils.ts'

// Hooks
import { useInfiniteSelectContext } from '../hooks/use-infinite-select-context'

// Types
import type { InfiniteSelectContentProps } from '../types/infinite-select.types'

export function InfiniteSelectContent({ className, style, children }: InfiniteSelectContentProps) {
  const { open, contentRef, triggerRef } = useInfiniteSelectContext()
  const [position, setPosition] = React.useState<{
    top: number
    left: number
    width: number
  } | null>(null)
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null)
  const prevScrollTopRef = React.useRef(0)

  // Restaura scroll após novos itens
  const restoreScroll = React.useCallback(() => {
    if (scrollContainerRef.current && prevScrollTopRef.current > 0) {
      scrollContainerRef.current.scrollTop = prevScrollTopRef.current
    }
  }, [])

  // Observa filhos para salvar/restaurar scroll quando items mudam
  const childrenCount = React.Children.count(children)
  React.useLayoutEffect(() => {
    restoreScroll()
  }, [childrenCount, restoreScroll])

  // Refs combinadas: inner div + posiciona o dropdown acima do trigger
  const innerRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      scrollContainerRef.current = node
      if (node) {
        contentRef.current = node.parentElement as HTMLDivElement | null
      }

      // Mede a altura real do conteúdo e posiciona acima do trigger
      if (node && open && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        const contentHeight = Math.min(node.scrollHeight, 240)
        setPosition({
          top: rect.top - contentHeight - 4,
          left: rect.left,
          width: rect.width,
        })
      }
    },
    [open, triggerRef, contentRef],
  )

  if (!open) return null

  return (
    <div
      ref={contentRef}
      role="listbox"
      data-slot="select-content"
      className={cn(
        'bg-popover text-popover-foreground z-50 max-h-60 min-w-[8rem] overflow-y-auto rounded-md border shadow-md',
        className,
      )}
      style={{
        position: 'fixed',
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        width: position?.width ?? 0,
        ...style,
      }}
    >
      <div ref={innerRef} className="p-1">
        {children}
      </div>
    </div>
  )
}
