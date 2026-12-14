import type * as React from 'react'

export type InfiniteSelectContextValue = {
  open: boolean
  value: string
  onValueChange: (value: string) => void
  onOpenChange: (open: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
}

export type InfiniteSelectRootProps = {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
}

export type InfiniteSelectTriggerProps = React.ComponentPropsWithoutRef<'button'> & {
  placeholder?: string
}

export type InfiniteSelectContentProps = {
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}

export type InfiniteSelectItemProps = {
  value: string
  children: React.ReactNode
  className?: string
  disabled?: boolean
}
