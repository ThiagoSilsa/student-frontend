import type { AuthRole, AuthUser } from '#/shared/types/auth.types'

export type SidebarGroup = {
  /** Chave i18n para o cabeçalho do grupo */
  label: string
  /** Itens dentro do grupo */
  items: SidebarItem[]
}

export type SidebarItem = {
  label: string
  icon: React.ElementType
  tooltipLabel?: string
  path?: string
  /**
   * Caminhos que pertencem a este item além do próprio `path`, para o menu
   * recolhível nascer aberto na página certa quando o endereço dela não desce
   * de `path`.
   */
  matchPaths?: string[]
  permissions?: string[]
  /** As permissões que o item precisa todas (`AccessRequirements.allPermissions`). */
  allPermissions?: string[]
  roles?: AuthRole[]
  /**
   * Componente renderizado à direita do rótulo, encostado na borda do botão.
   * Só em item folha: no item que abre, a borda direita é do chevron. É um
   * componente, e não um número, porque cada contador busca o próprio dado.
   */
  badge?: React.ElementType
  children?: SidebarItem[]
  /** Subgrupos com cabeçalho. Quando presente, substitui `children` na renderização. */
  groups?: SidebarGroup[]
}

export type SidebarFooterSectionProps = {
  open: boolean
  user: AuthUser | null
  onLogout: () => void
  onToggleSidebar: () => void
}

export type SidebarHeaderProps = {
  state: 'expanded' | 'collapsed' | string
  /** O rótulo abaixo da marca; sem ele, o do produto (`common.app.product`). */
  product?: string
  /** Para onde o clique no logo leva; sem ele, o Início do aluno. */
  homePath?: string
}

export type user = AuthUser | null
