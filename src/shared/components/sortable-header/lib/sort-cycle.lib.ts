// Types
import type { SortState } from '../types/sortable-header.types'

/**
 * Próxima direção ao clicar em uma coluna já ativa.
 *
 * O ciclo é **decrescente → crescente → sem ordenação**, e daí recomeça: o
 * terceiro clique devolve a tabela ao estado inicial, sem exigir recarregar a
 * página para desfazer uma ordenação.
 *
 * @param current - Direção vigente da coluna; `null` quando não ordenada.
 * @returns Próxima direção, ou `null` ao fechar o ciclo.
 */
export function resolveNextSortDirection(current: SortState): SortState {
  if (current === null) {
    return 'desc'
  }

  return current === 'desc' ? 'asc' : null
}

/**
 * Traduz a direção para o valor de `aria-sort` da célula.
 *
 * @param direction - Direção da coluna.
 * @returns `ascending`, `descending` ou `undefined` quando não ordenada.
 */
export function resolveAriaSort(direction: SortState): 'ascending' | 'descending' | undefined {
  if (direction === null) {
    return undefined
  }

  return direction === 'asc' ? 'ascending' : 'descending'
}
