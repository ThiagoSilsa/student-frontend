// Lib
import { canAccess } from '#/shared/lib/auth-access'

// Types
import type { AuthUser } from '#/shared/types/auth.types'
import type { BackofficeSidebarItem } from '../types/backoffice-sidebar.types'

/**
 * Os itens que a pessoa vê: basta uma das permissões do item, e a de
 * administração libera todos (regras de acesso e contas, §3.2).
 */
export function filterBackofficeItems(
  items: readonly BackofficeSidebarItem[],
  user: AuthUser | null,
): BackofficeSidebarItem[] {
  return items.filter((item) =>
    canAccess(user, { roles: ['STAFF'], permissions: item.permissions }),
  )
}

/**
 * Indica se o item é o da página aberta. O painel só vale no endereço exato,
 * porque todos os outros descem dele.
 */
export function isBackofficeItemActive(item: BackofficeSidebarItem, pathname: string): boolean {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (item.key === 'dashboard') return path === item.path
  return path === item.path || path.startsWith(`${item.path}/`)
}
