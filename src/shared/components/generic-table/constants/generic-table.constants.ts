// Types
import type { TableBreakpoint, TableContainerBreakpoint } from '../types/generic-table.types'

/**
 * Classes que escondem uma coluna inteira abaixo de um breakpoint. A célula e o
 * `<col>` levam classes diferentes: a tabela é `table-fixed`, e um `<col>` que
 * continuasse visível reservaria a largura da coluna escondida.
 *
 * Escritas por extenso para o Tailwind encontrá-las no código.
 */
export const HIDE_BELOW_CLASSES: Record<TableBreakpoint, { cell: string; column: string }> = {
  md: { cell: 'hidden md:table-cell', column: 'hidden md:table-column' },
  lg: { cell: 'hidden lg:table-cell', column: 'hidden lg:table-column' },
  '2xl': { cell: 'hidden 2xl:table-cell', column: 'hidden 2xl:table-column' },
}

/**
 * Como `HIDE_BELOW_CLASSES`, mas pela largura da própria tabela: o contêiner
 * dela se chama `generic-table`. Uma célula pode usar o mesmo nome para mostrar
 * o que a coluna escondida mostraria (`@3xl/generic-table:hidden`).
 */
export const HIDE_BELOW_CONTAINER_CLASSES: Record<
  TableContainerBreakpoint,
  { cell: string; column: string }
> = {
  '2xl': {
    cell: 'hidden @2xl/generic-table:table-cell',
    column: 'hidden @2xl/generic-table:table-column',
  },
  '3xl': {
    cell: 'hidden @3xl/generic-table:table-cell',
    column: 'hidden @3xl/generic-table:table-column',
  },
  '4xl': {
    cell: 'hidden @4xl/generic-table:table-cell',
    column: 'hidden @4xl/generic-table:table-column',
  },
}

/**
 * Controles que respondem ao próprio clique. O clique ou a tecla que começa
 * num deles fica com ele e não abre a linha.
 */
export const ROW_CONTROL_SELECTOR = [
  'a',
  'button',
  'input',
  'label',
  'select',
  'textarea',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="combobox"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="switch"]',
  '[role="tab"]',
].join(', ')

/**
 * Tamanhos de página que o seletor da `GenericTable` oferece. O maior fica em
 * 50 porque é o teto das listagens do backend. As opções da `EntityList` são
 * outras, e o porquê está em `ENTITY_LIST_LIMIT_OPTIONS`.
 */
export const GENERIC_TABLE_LIMIT_OPTIONS = [10, 20, 30, 50] as const

/** Tamanho de página de uma tela com `GenericTable` que não escolhe outro. */
export const GENERIC_TABLE_DEFAULT_LIMIT = 10
