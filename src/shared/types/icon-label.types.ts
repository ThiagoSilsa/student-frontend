// React
import type { ReactNode } from 'react'

export type IconLabelProps = {
  /** Ícone do canal ou da origem, desenhado dentro do círculo. */
  icon: ReactNode
  /** A linha de cima, em destaque. */
  title: ReactNode
  /** A linha de baixo: o número, o @ ou a hora. Sem ela, só o título. */
  description?: ReactNode
  /** Quebra o título e a descrição em vez de cortá-los com reticências. */
  wrap?: boolean
  className?: string
}
