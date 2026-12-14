import type { ReactNode } from 'react'

// TanStack Table
import type { ColumnDef, OnChangeFn, RowData, SortingState } from '@tanstack/react-table'

// Constants
import type { GENERIC_TABLE_LIMIT_OPTIONS } from '../constants/generic-table.constants'

// ─── Module augmentation: add className to ColumnMeta ───────────────────────
declare module '@tanstack/react-table' {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Classes do cabeçalho da coluna. */
    className?: string
    /** Esconde a coluna inteira (cabeçalho, células e `<col>`) abaixo do breakpoint. */
    hideBelow?: TableBreakpoint
    /**
     * Esconde a coluna inteira enquanto a própria tabela for mais estreita que
     * o tamanho, e não a tela. Para a tabela dentro de um card ou de uma seção,
     * que fica bem mais estreita que a tela quando os menus laterais aparecem.
     */
    hideBelowContainer?: TableContainerBreakpoint
    /**
     * A coluna fica com a largura que as outras deixam, e o `size` dela é
     * ignorado. Sem isto, a coluna sem `size` recebe os 150 px padrão do
     * TanStack, e a sobra se divide entre todas na proporção da largura.
     */
    fill?: boolean
    /**
     * Alinhamento do título no cabeçalho, com a seta de ordenação junto dele.
     * `right` nas colunas de número, que as células alinham à direita.
     */
    align?: 'left' | 'right'
  }
}

/** Um dos tamanhos de página que o seletor da `GenericTable` oferece. */
export type GenericTableLimit = (typeof GENERIC_TABLE_LIMIT_OPTIONS)[number]

/** Breakpoints em que uma coluna pode passar a aparecer. */
export type TableBreakpoint = 'md' | 'lg' | '2xl'

/**
 * Larguras da própria tabela em que uma coluna pode passar a aparecer: as do
 * Tailwind para container (`@2xl` é 672 px, `@3xl` 768 px, `@4xl` 896 px).
 */
export type TableContainerBreakpoint = '2xl' | '3xl' | '4xl'

export type GenericTableProps<TData> = {
  /** Dados a serem exibidos na tabela */
  data: TData[]

  /** Definições das colunas (TanStack Table) */
  columns: ColumnDef<TData>[]

  /** Estado de carregamento */
  loading?: boolean

  /** Total de registros (para paginação server-side) */
  total: number

  /** Índice da página atual (0-based) */
  pageIndex: number

  /** Quantidade de itens por página */
  pageSize: number

  /** Callback disparado ao mudar de página */
  onPageChange: (page: number) => void

  /** Callback disparado ao alterar o page size */
  onPageSizeChange: (size: number) => void

  /** Estado de ordenação atual */
  sorting?: SortingState

  /** Callback disparado ao alterar ordenação */
  onSortingChange?: OnChangeFn<SortingState>

  /** Filtros renderizados por composição */
  filters?: ReactNode

  /** Ações extras na toolbar */
  toolbar?: ReactNode

  /** Estado vazio customizado */
  emptyState?: ReactNode

  /** Habilita ordenação nas colunas */
  enableSorting?: boolean

  /** Labels da paginacao (para i18n). */
  paginationLabels?: TablePaginationLabels

  /** Callback disparado ao clicar em uma linha */
  onRowClick?: (row: TData) => void

  /**
   * O id de cada linha, que vira a chave dela. Sem ele, vale a posição. Quem
   * tira ou reordena linhas no lugar passa o id: pela posição, o estado de uma
   * linha (um menu aberto) passaria para a que ocupou o lugar dela.
   */
  getRowId?: (row: TData, index: number) => string

  /** Função para obter o aria-label da linha (acessibilidade). */
  getRowAriaLabel?: (row: TData) => string

  /**
   * Com `false`, a linha responde ao clique do mouse, mas não vira botão nem
   * recebe foco. Para a linha que tem botões próprios: dentro de um botão, eles
   * somem para o leitor de tela. Quem usa teclado abre pela coluna que põe um
   * botão na célula (o nome, por exemplo). O padrão é `true`.
   */
  rowAsButton?: boolean

  /**
   * Classes do container da tabela. Substituem o `overflow-x-auto` padrão; o
   * `relative`, que prende ao corte o rótulo `sr-only` dos cabeçalhos, fica
   * sempre.
   */
  tableContainerClassName?: string

  /**
   * Classes do bloco que envolve a tabela, entre a barra e a paginação. Como o
   * `contentClassName` da `EntityList`: quem já dá o espaço em volta (ex: a
   * seção com `space-y`) tira o `py-6` com `py-0`.
   */
  contentClassName?: string

  /**
   * Largura mínima da tabela, em pixels.
   *
   * A tabela é `w-full table-fixed`: sem um piso, oito colunas dividem o espaço
   * disponível e a de conteúdo longo some por baixo da borda. Com o piso, o
   * container rola na horizontal (o padrão dele é `overflow-x-auto`) em vez de
   * espremer as colunas.
   */
  tableMinWidth?: number

  /** Oculta a barra de paginação (útil para tabelas sem paginação). */
  hidePagination?: boolean

  /**
   * Linhas fixas depois das dos dados, num `<tfoot>`, com as mesmas colunas:
   * um total ou um item que não é dado da lista. Somem com o estado vazio.
   */
  footer?: ReactNode
}

export type UseGenericTableSearchOptions<TSearch extends Record<string, unknown>> = {
  path: string
  search: TSearch
}

export type UpdateSearchOptions = {
  /** Troca a entrada do histórico em vez de empilhar outra: o Voltar não volta ao endereço de antes. */
  replace?: boolean
}

export type UseGenericTableSearchReturn<TSearch extends Record<string, unknown>> = {
  limit: number | undefined
  offset: number | undefined
  pageIndex: number
  pageSize: number
  sortBy: string | undefined
  sortOrder: 'ASC' | 'DESC' | undefined
  sorting: SortingState
  updateSearch: (next: Partial<TSearch>, options?: UpdateSearchOptions) => void
  updatePagination: (next: Partial<TSearch>) => void
  updateOffset: (offset: number) => void
  updateLimit: (limit: number) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSortingChange: (updater: SortingState | ((old: SortingState) => SortingState)) => void
}

export type TableToolbarProps = {
  filters?: ReactNode
  toolbar?: ReactNode
}

export type TablePaginationLabels = {
  limit: string
  first: string
  previous: string
  next: string
  last: string
}

export type TablePaginationProps = {
  total: number
  pageIndex: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  labels: TablePaginationLabels
}

export type TableLoadingProps = {
  columns: number
  rows?: number
}

export type TableEmptyProps = {
  children?: ReactNode
}
