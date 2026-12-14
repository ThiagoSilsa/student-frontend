import type { ReactNode } from 'react'

/** Item do toggle generico. */
export type ToggleItem<T extends string = string> = {
  id: T
  label: string
  icon?: ReactNode
  disabled?: boolean
}

/** Props do componente Toggle generico. */
export type ToggleProps<T extends string = string> = {
  items: ToggleItem<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  /** Nome do grupo para o leitor de tela, quando nenhum texto à vista o nomeia. */
  ariaLabel?: string
}
