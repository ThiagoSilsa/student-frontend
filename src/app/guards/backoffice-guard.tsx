import { Navigate } from '@tanstack/react-router'

import type { ReactNode } from 'react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import { isStaff, STUDENT_HOME_PATH } from '#/shared/lib/auth-access'

/**
 * Guarda do backoffice: só a equipe entra. Sem sessão, vai para o login; o
 * aluno volta para o Início (regras de acesso e contas, §2.3).
 */
export function BackofficeGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isReady, user } = useAuth()

  if (!isReady) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (!isStaff(user)) {
    return <Navigate to={STUDENT_HOME_PATH} replace />
  }

  return <>{children}</>
}
