// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import notebooksService from '../services/notebooks.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

/**
 * Organizar os cadernos (regras de Cadernos, §3.2, §3.3 e §4.5): criar vazio,
 * renomear, apagar e reiniciar. Cada ação refaz a lista; o erro vira aviso
 * (§7).
 *
 * @returns As mutações.
 */
export function useNotebookActions() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('notebooks')
  const { t: tCommon } = useTranslation('common')

  const refresh = () => queryClient.invalidateQueries({ queryKey: studentQueryKeys.notebooks })
  const onError = (error: unknown) => {
    toast.error(tCommon(getAPIErrorTranslationKey(error)))
  }

  const create = useMutation({
    mutationFn: (name: string) => notebooksService.createEmpty(name),
    onSuccess: async () => {
      await refresh()
      toast.success(t('create.created'))
    },
    onError,
  })

  const rename = useMutation({
    mutationFn: ({ notebookId, name }: { notebookId: string; name: string }) =>
      notebooksService.rename(notebookId, name),
    onSuccess: async () => {
      await refresh()
      toast.success(t('rename.renamed'))
    },
    onError,
  })

  const remove = useMutation({
    mutationFn: (notebookId: string) => notebooksService.remove(notebookId),
    onSuccess: async () => {
      await refresh()
      toast.success(t('delete.deleted'))
    },
    onError,
  })

  const reset = useMutation({
    mutationFn: (notebookId: string) => notebooksService.reset(notebookId),
    onSuccess: async () => {
      await refresh()
      toast.success(t('reset.done'))
    },
    onError,
  })

  return { create, rename, remove, reset }
}
