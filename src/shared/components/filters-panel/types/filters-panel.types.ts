// React
import type { ComponentProps, ReactNode } from 'react'

/** Uma opção das listas de filtro: o id que recorta e o nome que a tela mostra. */
export type FilterOption = {
  id: string
  name: string
}

/** Props do botão "Filtros" com o painel que guarda todos os filtros da tela. */
export type FiltersPanelProps = {
  /** Quantos filtros estão em uso, para o selo do botão. A busca não conta. */
  activeCount: number
  /**
   * Linha de resumo no topo do painel, como "19 leads com estes filtros". Sem
   * ela, o topo mostra só o título.
   */
  summary?: ReactNode
  /** Tira todos os filtros. O "Limpar tudo" só aparece com algum em uso. */
  onClear: () => void
  /**
   * Colunas do painel. Duas cabem os grupos lado a lado; uma serve à tela com
   * poucos filtros, que não precisa de um painel largo.
   */
  columns?: 1 | 2
  /**
   * Painel de duas colunas um pouco mais largo (42rem em vez de 38rem), para a
   * tela cujo valor mais longo não cabe inteiro no campo, como o "Todas as
   * campanhas do anúncio" de Contatos. Sem efeito numa coluna só.
   */
  wide?: boolean
  /**
   * Abertura controlada por quem usa. Sem ela o painel abre e fecha sozinho, pelo
   * botão. Serve à ficha de multi-escolha, que troca o valor no próprio painel:
   * a lista com busca e etiquetas já mora lá, e uma segunda cópia na ficha
   * divergiria dela.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Os grupos de campos (`FiltersPanelGroup`). */
  children: ReactNode
}

/** Props de um grupo de campos do painel, com o título opcional em cima. */
export type FiltersPanelGroupProps = {
  title?: string
  /** Classes do grupo, como `sm:col-span-2` para ocupar as duas colunas do painel. */
  className?: string
  children: ReactNode
}

/** Props de um campo do painel: o rótulo em cima e o controle embaixo. */
export type FilterFieldProps = {
  label: string
  children: ReactNode
}

/**
 * Props da ficha de um filtro em uso.
 *
 * O controle que troca o valor chega pronto em `children` — uma `FilterChipMenu`
 * ou o gatilho de outro filtro (o de atendente) desenhado com `FilterChipButton`
 * —, e a ficha só acrescenta a moldura e o X. Sem `children`, ela mostra o
 * rótulo como texto, como no "Sem contato", que não tem valor a trocar.
 */
export type FilterChipProps = {
  label: string
  /**
   * Tira o filtro. Sem ele a ficha não tem X: é o caso do filtro em repouso que
   * a tela mostra mesmo assim, como o período padrão da Auditoria, que recorta
   * a consulta e por isso precisa estar à vista.
   */
  onRemove?: () => void
  children?: ReactNode
}

/** Props do botão que abre a troca de valor dentro da ficha. */
export type FilterChipButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: string
  value: string
}

/** Props da lista de valores que abre ao clicar numa ficha. */
export type FilterChipMenuProps = {
  label: string
  /** O valor em vigor, escrito na ficha. */
  valueLabel: string
  options: FilterOption[]
  /** O id em vigor, marcado na lista. */
  selectedId?: string
  onSelect: (id: string) => void
  /**
   * Opções que não fecham a lista ao serem escolhidas: o "Personalizado" do
   * período, que ainda pede o intervalo no calendário de `footer`.
   */
  keepOpenOn?: string[]
  /** Conteúdo abaixo da lista, como o calendário do período personalizado. */
  footer?: ReactNode
}

/** Props da lista de opções, com a escolhida marcada. */
export type FilterOptionListProps = {
  options: FilterOption[]
  selectedId?: string
  onSelect: (id: string) => void
  /** Nome acessível do grupo de opções. */
  label: string
}

/** Props da linha de fichas, que termina no "Limpar filtros". */
export type FilterChipsProps = {
  onClear: () => void
  /**
   * Mostra o "Limpar filtros" no fim da linha. Falso quando a linha só tem
   * fichas em repouso (ver `FilterChipProps.onRemove`): não há o que limpar.
   */
  showClear?: boolean
  children: ReactNode
}
