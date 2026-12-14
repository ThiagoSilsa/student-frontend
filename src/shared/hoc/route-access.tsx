import type { ComponentType } from 'react'

// Types
import type { AccessRequirements } from '../types/auth.types'

// Components
import { AuthBlock } from '#/shared/components'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import { canAccess } from '#/shared/lib/auth-access'

/**
 * HOC para proteger rotas com base em requisitos de acesso (regras de acesso e
 * contas, §3.2). Sem o acesso, mostra o bloco de sem acesso.
 *
 * Exemplo de uso:
 * const ProtectedPage = withRouteAccess({ permissions: [STAFF_PERMISSIONS.CONTENT] }, MyPage)
 */
export function withRouteAccess<TProps extends object>(
  requirements: AccessRequirements,
  Component: ComponentType<TProps>,
  Fallback: ComponentType = AuthBlock,
) {
  return function RouteAccessWrapper(props: TProps) {
    const { isReady, user } = useAuth()

    if (!isReady) {
      return null
    }

    if (!canAccess(user, requirements)) {
      return <Fallback />
    }

    return <Component {...props} />
  }
}
