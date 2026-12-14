'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// Query
import { useQueryClient } from '@tanstack/react-query'

// Toast
import { toast } from 'sonner'

// i18n
import { useTranslation } from 'react-i18next'

// Types
import type { ReactNode } from 'react'
import type { AuthContextValue, AuthSession, AuthUser } from '#/shared/types/auth.types'

// Lib
import {
  clearAuthSession,
  ensureAuthSessionId,
  getAuthSessionId,
  getStoredAuthSession,
  setAuthSession,
} from '#/shared/lib/auth-storage'
import { isTokenValid } from '#/shared/lib/auth-token'
import { broadcastLogout, subscribeToLogout } from '#/shared/lib/logout-broadcast.lib'
import { detachFromOpener } from '#/shared/lib/opened-tab.lib'

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Sessão da aba: lê o login guardado ao abrir, entra e sai. Sair numa aba fecha
 * a sessão nas abas abertas pelos links internos, como no CRM.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  useEffect(() => {
    detachFromOpener()

    const storedSession = getStoredAuthSession()

    if (storedSession) {
      ensureAuthSessionId()
      setToken(storedSession.accessToken)
      setUser(storedSession.user)
    } else {
      clearAuthSession()
      setToken(null)
      setUser(null)
    }

    setIsReady(true)
  }, [])

  /*
    O cache de consultas é da pessoa que está saindo: a próxima conta a entrar
    nesta aba não pode receber os dados de quem saiu.
  */
  const endLocalSession = () => {
    clearAuthSession()
    queryClient.clear()
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    return subscribeToLogout((sessionId) => {
      if (sessionId !== getAuthSessionId()) return
      endLocalSession()
    })
  }, [])

  const login = (session: AuthSession) => {
    if (!isTokenValid(session.accessToken)) {
      clearAuthSession()
      setToken(null)
      setUser(null)
      toast.error(t('errors.invalid-token'))
      return
    }
    queryClient.clear()
    setAuthSession(session)
    setToken(session.accessToken)
    setUser(session.user)
  }

  const logout = () => {
    const sessionId = getAuthSessionId()
    endLocalSession()
    if (sessionId) broadcastLogout(sessionId)
  }

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token,
      isReady,
      login,
      logout,
    }),
    [token, user, isReady],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
