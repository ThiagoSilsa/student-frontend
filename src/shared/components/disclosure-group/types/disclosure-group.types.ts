// React
import type { ReactNode } from 'react'

/** Props do grupo que abre e fecha pelo cabeçalho, com o estado de fora. */
export type DisclosureGroupProps = {
  /** O nome do grupo (uma disciplina, por exemplo); é o nome do botão. */
  title: ReactNode
  /** O que o grupo resume, visível também fechado (as contagens). */
  meta?: ReactNode
  /** Se o grupo está aberto: quem usa guarda o estado (no endereço, por exemplo). */
  open: boolean
  /** Abre o fechado ou fecha o aberto. */
  onToggle: () => void
  /** O nível do título no documento. Padrão: `h2`. */
  headingLevel?: 2 | 3 | 4
  /** O conteúdo, que só monta aberto. */
  children: ReactNode
  className?: string
}
