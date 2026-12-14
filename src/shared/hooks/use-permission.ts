import { useAuth } from '#/app/providers/auth-provider'

/**
 * Hook para verificar se o usuário atual possui uma permissão específica.
 *
 * @param code Código da permissão (ex.: 'BACKOFFICE_CONTENT', 'BACKOFFICE_MODERATION').
 * @returns `true` se o usuário possui a permissão, `false` caso contrário.
 */
export function usePermission(code: string): boolean {
  const { user } = useAuth()
  return user?.permissionCodes?.includes(code) ?? false
}
