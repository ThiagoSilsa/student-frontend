/** A página de uma lista paginada pela URL, já corrigida pelo `validateSearch`. */
export type ListPageSearch = {
  /** Itens por página, entre as opções do seletor da tela. */
  limit: number
  /** O começo da página, múltiplo do `limit`. */
  offset: number
}
