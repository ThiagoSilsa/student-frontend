// React
import type { ElementType } from 'react'

/** As chaves dos itens da barra do backoffice; o rótulo é `items.<key>`. */
export type BackofficeSidebarKey =
  'dashboard' | 'goals' | 'courses' | 'content' | 'reports' | 'moderation' | 'students' | 'team'

/** Um item da barra do backoffice. */
export type BackofficeSidebarItem = {
  key: BackofficeSidebarKey
  path: string
  icon: ElementType
  /**
   * As permissões das quais basta uma (regras de acesso e contas, §3.2).
   * Sem lista, o item aparece para toda a equipe.
   */
  permissions?: string[]
}
