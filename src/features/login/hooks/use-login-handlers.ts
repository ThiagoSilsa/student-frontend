// React
import { useState } from 'react'

// TanStack Router
import { useNavigate } from '@tanstack/react-router'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// Services
import authService from '../services/auth.service'

// Lib
import { demoSessionForCredentials } from '../lib/demo-login.lib'
import { markLoginArrival } from '#/shared/lib/login-arrival.lib'
import { homePathFor } from '#/shared/lib/auth-access'
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Mocks
import { isDemoEmail } from '#/shared/mocks'

// Utils
import { prefersReducedMotion } from '#/shared/utils/prefers-reduced-motion'

// Constants
import { LOGIN_EXIT_MS } from '../constants/login-transition.constants'

// Types
import type { LoginSchema } from '../schemas/auth.schema'
import type { AuthSession } from '#/shared/types/auth.types'
import type { UseLoginHandlersReturn } from '../types/login.types'

// Provider
import { useAuth } from '#/app/providers/auth-provider'

/** A chave do erro de credenciais, a mesma de qualquer login recusado. */
const INVALID_CREDENTIALS_KEY = 'errors.invalidCredentials'

/**
 * Hook que centraliza o envio do formulário de login: abre a sessão (local,
 * para as contas demo; pela API, para as demais) e leva cada papel à sua área
 * (regras de acesso e contas, §2.3 e §5.1).
 *
 * @returns Handlers e estados para o formulário de login.
 */
export function useLoginHandlers(): UseLoginHandlersReturn {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const auth = useAuth()
  const { t: tc } = useTranslation('common')

  const [isLeaving, setIsLeaving] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  /**
   * Abre a sessão e sai do login para a área do papel.
   *
   * A tela se dissolve antes de a rota trocar, e a marca de chegada faz a
   * área montar animada. Quem pediu menos movimento troca de tela na hora. Se
   * a navegação falhar, a tela volta a aparecer: dissolvida, ela ficaria em
   * branco e sem resposta até recarregar.
   */
  const enterArea = async (session: AuthSession) => {
    setIsLeaving(true)
    auth.login(session)
    await queryClient.invalidateQueries()

    if (!prefersReducedMotion()) {
      await new Promise((resolve) => setTimeout(resolve, LOGIN_EXIT_MS))
    }

    markLoginArrival()

    try {
      await navigate({ to: homePathFor(session.user) })
    } catch (error) {
      setIsLeaving(false)
      console.error('Navigation after login failed:', error)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: LoginSchema) => authService.login(values),

    onSuccess: async (data) => {
      await enterArea({ accessToken: data.accessToken, user: data.user })
    },

    onError: (error) => {
      toast.error(tc(getAPIErrorTranslationKey(error)))
      console.error('Login failed:', { endpoint: '/auth/login', error })
    },
  })

  /**
   * Submete o formulário de login.
   *
   * A conta demo nunca vai à rede (regras de acesso e contas, §4.2), nem com a
   * senha errada: a recusa é local e diz o mesmo que um login recusado (§4.3).
   *
   * @param values - Credenciais validadas do formulário.
   */
  const handleSubmit = async (values: LoginSchema) => {
    setLocalError(null)

    if (isDemoEmail(values.email)) {
      const demoSession = demoSessionForCredentials(values.email, values.password)
      if (!demoSession) {
        setLocalError(INVALID_CREDENTIALS_KEY)
        return
      }
      await enterArea(demoSession)
      return
    }

    try {
      await mutation.mutateAsync(values)
    } catch {
      // Já tratada em `onError`.
    }
  }

  const errorKey = localError ?? (mutation.error ? getAPIErrorTranslationKey(mutation.error) : null)

  return {
    handleSubmit,
    isSubmitting: mutation.isPending,
    isLeaving,
    authError: errorKey ? tc(errorKey) : null,
    clearAuthError: () => {
      setLocalError(null)
      mutation.reset()
    },
  }
}
