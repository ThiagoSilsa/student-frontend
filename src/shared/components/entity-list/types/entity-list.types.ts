import type { Key, ReactNode } from 'react'

// Constants
import type { ENTITY_LIST_LIMIT_OPTIONS } from '../constants/entity-list.constants'

/** Um dos tamanhos de página que o seletor da `EntityList` oferece. */
export type EntityListLimit = (typeof ENTITY_LIST_LIMIT_OPTIONS)[number]

export type EntityListPaginationLabels = {
  limit: string
  first: string
  previous: string
  next: string
  last: string
}

export type EntityListPaginationProps = {
  limit: number
  offset: number
  onLimitChange: (limit: number) => void
  onOffsetChange: (offset: number) => void
  labels: EntityListPaginationLabels
  /**
   * Trava os botões e o seletor. Serve à tela que segura a resposta anterior
   * enquanto a nova chega: o total dela é de outro recorte, e "última" levaria
   * a uma página que não existe mais.
   */
  disabled?: boolean
}

export type EntityListPaginationViewProps = EntityListPaginationProps & {
  total: number
}

export type EntityListProps<TItem> = {
  items: TItem[]
  total: number
  loading?: boolean
  renderItem: (item: TItem) => ReactNode
  /**
   * A chave de cada item. Sem ela, vale a posição, que serve a uma lista que
   * só muda inteira. Quem tira ou reordena itens no lugar (a Equipe, com a
   * presença) passa o id: pela posição, o estado de um item (um menu aberto)
   * passaria para o que ocupou o lugar dele.
   */
  getItemKey?: (item: TItem, index: number) => Key
  filters?: ReactNode
  toolbar?: ReactNode
  gridClassName?: string
  /**
   * Classes da faixa que envolve a grade, a lista vazia e o carregamento.
   *
   * Somam-se às padrão em vez de substituí-las — ao contrário de
   * `gridClassName`, que troca a grade inteira. O uso comum é encostar o
   * espaçamento vertical (`py-6`) quando a lista já vive dentro de um bloco que
   * tem o seu.
   */
  contentClassName?: string
  /**
   * Classes de cada bloco do esqueleto de carregamento.
   *
   * Existe para a espera ter a forma do que vai chegar: a altura padrão é de
   * cartão, e numa listagem em linha ela anunciaria uma tela diferente da que
   * aparece meio segundo depois.
   */
  loadingItemClassName?: string
  /**
   * Classes da faixa que envolve a paginação.
   *
   * Somam-se às padrão. Serve a quem já fecha a lista com um traço próprio: a
   * folga padrão deixaria esse traço e a borda da paginação separados por um
   * vão, lido como uma faixa vazia entre a lista e os controles.
   */
  paginationClassName?: string
  emptyState?: ReactNode
  pagination?: EntityListPaginationProps
}

export type SearchRecord = Record<string, unknown>

export type UseEntityListSearchOptions<TSearch extends SearchRecord> = {
  path: string
  search: TSearch
}

export type EntityListEmptyProps = {
  children?: ReactNode
}

export type EntityListGridProps = {
  children: ReactNode
  className?: string
}

export type EntityListLoadingProps = {
  count?: number
  gridClassName?: string
  itemClassName?: string
}

export type EntityListToolbarProps = {
  filters?: ReactNode
  toolbar?: ReactNode
}
