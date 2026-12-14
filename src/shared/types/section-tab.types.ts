/**
 * Como a seção aberta chega a uma página e volta dela.
 *
 * Vem por prop, e não da URL na própria página: quem lê o endereço é a rota,
 * com `useSectionTab()`. É o que mantém a página montável em teste sem levantar
 * a árvore de rotas inteira.
 */
export type SectionTabProps = {
  /** Seção pedida pelo endereço; ausente ou desconhecida abre a primeira. */
  tab?: string
  /**
   * Chamado ao trocar de seção, para a rota gravar no endereço. Com `replace`,
   * a troca substitui o endereço em vez de empurrar no histórico: é o caso do
   * endereço antigo que a página resolve sozinha, sem a pessoa pedir.
   */
  onTabChange?: (tab: string, options?: SectionTabChangeOptions) => void
}

/** Como a troca de seção grava o endereço. */
export type SectionTabChangeOptions = {
  replace?: boolean
}
