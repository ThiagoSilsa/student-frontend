'use client'

import { Navigate } from '@tanstack/react-router'

import type { ReactNode } from 'react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import { isStaff, STAFF_HOME_PATH } from '#/shared/lib/auth-access'

/**
 * Guarda da área do aluno. Sem sessão, vai para o login; a equipe vai para o
 * backoffice, que é a área dela (regras de acesso e contas, §2.3).
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isReady, user } = useAuth()

  if (!isReady) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />
  }

  if (isStaff(user)) {
    return <Navigate to={STAFF_HOME_PATH} replace />
  }

  return <>{children}</>
}
