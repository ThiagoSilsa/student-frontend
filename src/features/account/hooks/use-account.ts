// TanStack Query
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import accountService from '../services/account.service'

// Constants
import { COURSE_SCOPE_KEY, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'
import { accountQueryKeys } from '../constants/account-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Types
import type { StudentPreferences } from '#/shared/schemas/student-preferences.schema'

/** O aviso de erro de toda ação de Minha conta (regras de conta e privacidade, §2.2). */
function useErrorToast() {
  const { t } = useTranslation('common')
  return (error: unknown) => {
    toast.error(t(getAPIErrorTranslationKey(error)))
  }
}

/**
 * Troca o nome (§3.1): o aluno devolvido entra no cache, e a saudação e a
 * barra lateral mudam na hora.
 *
 * @returns A mutação.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const onError = useErrorToast()
  return useMutation({
    mutationFn: (name: string) => accountService.updateProfile(name),
    onSuccess: (me) => {
      queryClient.setQueryData(studentQueryKeys.me, me)
    },
    onError,
  })
}

/**
 * As preferências de estudo (§4).
 *
 * @returns A consulta.
 */
export function usePreferences() {
  return useQuery({
    queryKey: accountQueryKeys.preferences,
    queryFn: () => accountService.getPreferences(),
  })
}

/**
 * Grava as preferências (§4.3). O Início e Flashcards, que dependem delas,
 * ficam velhos e se refazem quando a tela deles abrir.
 *
 * @returns A mutação.
 */
export function useSavePreferences() {
  const queryClient = useQueryClient()
  const onError = useErrorToast()
  return useMutation({
    mutationFn: (preferences: StudentPreferences) => accountService.savePreferences(preferences),
    onSuccess: async (saved) => {
      queryClient.setQueryData(accountQueryKeys.preferences, saved)
      await queryClient.invalidateQueries({ queryKey: COURSE_SCOPE_KEY, refetchType: 'none' })
    },
    onError,
  })
}

/**
 * A assinatura (§6).
 *
 * @returns A consulta.
 */
export function useSubscription() {
  return useQuery({
    queryKey: accountQueryKeys.subscription,
    queryFn: () => accountService.getSubscription(),
  })
}

/**
 * Cancela ou reativa a assinatura (§6.5).
 *
 * @returns A mutação.
 */
export function useChangeSubscription() {
  const queryClient = useQueryClient()
  const onError = useErrorToast()
  return useMutation({
    mutationFn: (action: 'cancel' | 'reactivate') => accountService.changeSubscription(action),
    onSuccess: (subscription) => {
      queryClient.setQueryData(accountQueryKeys.subscription, subscription)
    },
    onError,
  })
}

/**
 * Pede o arquivo de "Baixar meus dados" (§7.1).
 *
 * @returns A mutação.
 */
export function useExportData() {
  const onError = useErrorToast()
  return useMutation({ mutationFn: () => accountService.exportData(), onError })
}

/**
 * Exclui a conta (§7.2 e §7.3). Quem chama encerra a sessão.
 *
 * @returns A mutação.
 */
export function useDeleteAccount() {
  const onError = useErrorToast()
  return useMutation({ mutationFn: () => accountService.deleteAccount(), onError })
}

/**
 * Restaura a demonstração (§7.4): tudo o que a tela mostra pode ter mudado
 * (cursos, curso ativo, preferências), e as consultas recomeçam do zero.
 *
 * @returns A mutação.
 */
export function useResetDemo() {
  const queryClient = useQueryClient()
  const onError = useErrorToast()
  return useMutation({
    mutationFn: () => accountService.resetDemo(),
    onSuccess: async () => {
      await queryClient.resetQueries()
    },
    onError,
  })
}
