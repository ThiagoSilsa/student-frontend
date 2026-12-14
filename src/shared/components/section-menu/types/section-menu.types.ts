// React
import type { ElementType, ReactNode } from 'react'

/** Um item do menu, já com o rótulo traduzido. */
export type SectionMenuItem = {
  /** Identifica o item: é o que `activeKey` compara. */
  key: string
  label: string
  /**
   * Outras palavras pelas quais a busca acha o item, além do rótulo, já
   * traduzidas e separadas por espaço. Servem ao item que junta assuntos que o
   * rótulo não nomeia todos. Não aparecem na tela.
   */
  keywords?: string
  /** Ícone do item. */
  icon?: ElementType
  /** Quantos há na seção, num selo ao lado do rótulo. Fora da busca e da trilha. */
  count?: number
  /**
   * O tom do selo: `warning` (âmbar) quando a contagem é de itens que precisam
   * de atenção, e não uma quantidade comum. Sem ele, o selo é o roxo claro.
   */
  countTone?: 'default' | 'warning'
  /**
   * Um sinal depois do rótulo. O ponto marca a seção que pede atenção: âmbar em
   * `warning` e vermelho em `critical`. Nos passos de um assistente, `done` é o
   * círculo verde com o visto e `skipped` o traço cinza. O `label` vai junto do
   * rótulo para o leitor de tela, porque o sinal não diz sozinho.
   */
  status?: SectionMenuItemStatus
}

/** O sinal de um item do menu: o ponto de aviso, ou o feito e o pulado de um passo. */
export type SectionMenuItemStatus = {
  tone: 'warning' | 'critical' | 'done' | 'skipped'
  label: string
}

/** Os tons que desenham um ponto. */
export type SectionMenuDotTone = Extract<SectionMenuItemStatus['tone'], 'warning' | 'critical'>

/** Os tons que desenham um ícone, nos passos de um assistente. */
export type SectionMenuMarkTone = Exclude<SectionMenuItemStatus['tone'], SectionMenuDotTone>

/** Props do sinal de um item. */
export type SectionMenuStatusDotProps = {
  status: SectionMenuItemStatus
}

/** Um grupo do menu, com título e os itens dele. */
export type SectionMenuGroup<TItem extends SectionMenuItem = SectionMenuItem> = {
  key: string
  label: string
  items: TItem[]
}

/** Os textos que o menu usa com ou sem a busca. */
export type SectionMenuBaseLabels = {
  /** Nome do menu para leitor de tela (`aria-label` do `nav`). */
  navigation: string
  /** Rótulo do seletor do celular. */
  select: string
}

/**
 * Os textos do menu, que cada tela traduz no próprio namespace: "Buscar
 * configuração" não serve para a Importação.
 */
export type SectionMenuLabels = SectionMenuBaseLabels & {
  /** Rótulo e placeholder da busca. */
  search: string
  /** Rótulo do botão que apaga a busca. */
  clear: string
  /** Aviso de busca sem resultado. */
  empty: string
}

/**
 * Com busca (o padrão), o menu pede os textos dela; sem busca, não. Um menu de
 * poucos itens não precisa de campo para achá-los.
 */
type SectionMenuSearchProps =
  | { searchable?: true; labels: SectionMenuLabels }
  | { searchable: false; labels: SectionMenuBaseLabels }

/**
 * Uma ação que não é seção, no fim do menu: na área de trabalho, um item
 * dentro de um grupo com título, o último da lista, que rola com ela; no celular, um botão
 * só com o ícone ao lado do seletor. O item não recebe o destaque de item
 * ativo e não chama `onSelect`.
 */
export type SectionMenuAction = {
  /** Título do grupo, em caixa alta como os outros. */
  groupLabel: string
  /** Rótulo do item, e nome acessível do botão do celular. */
  label: string
  /**
   * Nome acessível mais preciso que o rótulo, nos dois botões (também no
   * `title`): na página de um registro, "Auditoria desta unidade".
   */
  accessibleLabel?: string
  icon: ElementType
  /** A ação abre um modal: o leitor de tela anuncia o item como tal. */
  opensDialog?: boolean
  onClick: () => void
}

/** Props do menu, nas duas formas: lista ao lado e seletor no celular. */
export type SectionMenuProps<TItem extends SectionMenuItem = SectionMenuItem> = {
  groups: SectionMenuGroup<TItem>[]
  activeKey: string
  /** Chamado ao escolher um item que não é o aberto. */
  onSelect: (item: TItem) => void
  className?: string
} & SectionMenuSearchProps

/** Props do layout: o menu, a trilha "Grupo / Item" e o conteúdo do item. */
export type SectionMenuLayoutProps<TItem extends SectionMenuItem = SectionMenuItem> = {
  groups: SectionMenuGroup<TItem>[]
  activeKey: string
  /** Chamado ao escolher um item que não é o aberto. */
  onSelect: (item: TItem) => void
  /**
   * Fica na linha da trilha, à direita: um filtro que vale para a seção aberta.
   * Na seção sem ação de uma página que tem ação em outra, passe `null`: a
   * linha guarda a altura da ação na área de trabalho, e a trilha não pula ao
   * trocar de seção. Ausente, a trilha fica sozinha, sem altura reservada.
   */
  trailAction?: ReactNode
  /** A ação no fim do menu; ausente, o grupo não aparece. */
  menuAction?: SectionMenuAction
  children: ReactNode
} & SectionMenuSearchProps
