// Constants
import {
  HIDE_BELOW_CLASSES,
  HIDE_BELOW_CONTAINER_CLASSES,
  ROW_CONTROL_SELECTOR,
} from '../constants/generic-table.constants'

// Types
import type { ColumnDef, ColumnMeta } from '@tanstack/react-table'

/**
 * A largura da coluna no `<col>`, no cabeçalho e na célula: o `size`, ou nada
 * na coluna `fill`, que fica com a largura que sobra.
 */
export function columnWidth<TData>(columnDef: ColumnDef<TData, unknown>): string | undefined {
  if (columnDef.meta?.fill || !columnDef.size) return undefined
  return `${columnDef.size}px`
}

/**
 * As classes que escondem a coluna, pela tela (`hideBelow`) e pela largura da
 * própria tabela (`hideBelowContainer`). A célula e o `<col>` levam classes
 * diferentes: a tabela é `table-fixed`, e um `<col>` visível reservaria a
 * largura da coluna escondida.
 */
export function columnHideClasses<TData, TValue>(
  meta: ColumnMeta<TData, TValue> | undefined,
  part: 'cell' | 'column',
): string | undefined {
  const classes = [
    meta?.hideBelow && HIDE_BELOW_CLASSES[meta.hideBelow][part],
    meta?.hideBelowContainer && HIDE_BELOW_CONTAINER_CLASSES[meta.hideBelowContainer][part],
  ].filter(Boolean)

  return classes.length > 0 ? classes.join(' ') : undefined
}

/**
 * Se o clique ou a tecla é de um controle, e não da linha.
 *
 * O controle dentro da linha (um botão de ação, um link) faz só o que é dele.
 * O evento que vem de um portal, como o item de um menu aberto na célula,
 * também: o React o faz subir até a linha, mas ele não está dentro dela.
 */
export function startedOnRowControl(event: {
  target: EventTarget
  currentTarget: Element
}): boolean {
  const target = event.target as Element

  if (!event.currentTarget.contains(target)) {
    return true
  }

  const control = target.closest(ROW_CONTROL_SELECTOR)
  return control !== null && control !== event.currentTarget
}
