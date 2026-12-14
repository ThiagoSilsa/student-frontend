// React
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react'

/** Direção de ordenação de uma coluna. */
export type SortDirection = 'asc' | 'desc'

/**
 * Estado de ordenação de uma coluna.
 *
 * `null` significa "não ordenada" — distinto de `'asc'`, e é o estado que fecha
 * o ciclo de cliques.
 */
export type SortState = SortDirection | null

export type SortableHeaderProps = {
  /** Conteúdo da célula (rótulo da coluna). */
  children: ReactNode
  /**
   * Direção ativa desta coluna. `null` ou ausente = não ordenada.
   */
  direction?: SortState
  /**
   * Ação de ordenar. **Ausente torna a coluna não ordenável**: sem cursor de
   * clique, sem seta e sem foco por teclado.
   *
   * Recebe o evento para que o consumidor possa ler modificadores (ex.: shift
   * para ordenação múltipla).
   */
  onSort?: (event: MouseEvent<HTMLTableCellElement> | KeyboardEvent<HTMLTableCellElement>) => void
  /** Alinhamento do conteúdo. @default 'left' */
  align?: 'left' | 'right'
  className?: string
  style?: CSSProperties
  colSpan?: number
}
