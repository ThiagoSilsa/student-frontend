import * as React from 'react'

// Hooks
import { InfiniteSelectContext } from './hooks/use-infinite-select-context'

// Components
import { InfiniteSelectContent } from './components/infinite-select-content'
import { InfiniteSelectItem } from './components/infinite-select-item'
import { InfiniteSelectTrigger } from './components/infinite-select-trigger'

// Types
import type {
  InfiniteSelectContextValue,
  InfiniteSelectRootProps,
} from './types/infinite-select.types'

function InfiniteSelectRoot({ value, onValueChange, children }: InfiniteSelectRootProps) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)

  const ctx = React.useMemo<InfiniteSelectContextValue>(
    () => ({
      open,
      value,
      onValueChange,
      onOpenChange: setOpen,
      triggerRef,
      contentRef,
    }),
    [open, value, onValueChange],
  )

  // Fecha ao clicar fora
  React.useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    // Delay para evitar que o clique que abriu feche imediatamente
    const id = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside)
    }, 0)

    return () => {
      clearTimeout(id)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  // Fecha ao pressionar Escape
  React.useEffect(() => {
    if (!open) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open])

  return <InfiniteSelectContext.Provider value={ctx}>{children}</InfiniteSelectContext.Provider>
}

export const InfiniteSelect = Object.assign(InfiniteSelectRoot, {
  Trigger: InfiniteSelectTrigger,
  Content: InfiniteSelectContent,
  Item: InfiniteSelectItem,
})
