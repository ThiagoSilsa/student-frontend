// Router
import { Navigate } from '@tanstack/react-router'

// Components
import { LoginCard } from '../components/login-card'
import { PublicPageShell } from '#/shared/components/public-page-shell'

// Hooks
import { useLoginHandlers } from '../hooks/use-login-handlers'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import { homePathFor } from '#/shared/lib/auth-access'

/**
 * Página de login.
 *
 * Orquestra o login aqui, e não dentro do cartão, porque a saída para a área
 * dissolve a moldura inteira, que fica por fora do cartão. Quem já tem sessão
 * e abre o login vai direto para a área do papel (regras de acesso e contas,
 * §5.1); durante a saída animada, quem navega é o próprio login.
 */
export function LoginPage() {
  const login = useLoginHandlers()
  const { isReady, isAuthenticated, user } = useAuth()

  if (isReady && isAuthenticated && !login.isLeaving) {
    return <Navigate to={homePathFor(user)} replace />
  }

  return (
    <PublicPageShell isLeaving={login.isLeaving}>
      <LoginCard login={login} />
    </PublicPageShell>
  )
}
