import * as React from 'react'

import type { InfiniteSelectContextValue } from '../types/infinite-select.types'

export const InfiniteSelectContext = React.createContext<InfiniteSelectContextValue | null>(null)

export function useInfiniteSelectContext() {
  const ctx = React.useContext(InfiniteSelectContext)
  if (!ctx)
    throw new Error('InfiniteSelect compound components must be used within <InfiniteSelect>')
  return ctx
}
