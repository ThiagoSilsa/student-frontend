// TanStack Query
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import questionsService from '../services/questions.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Types
import type { CreateNotebookPayload, NotebookView } from '#/shared/types/notebook.types'

/**
 * Os cadernos do aluno e os que já têm a questão, para o "Salvar no caderno"
 * (regras de Questões, §4.9; regras de Cadernos, §3.4). Só busca com a janela
 * aberta.
 *
 * @param questionId - A questão.
 * @param enabled - Se a janela está aberta.
 * @returns As duas consultas.
 */
export function useQuestionNotebooks(questionId: string, enabled: boolean) {
  const notebooks = useQuery({
    queryKey: studentQueryKeys.notebookList('custom'),
    queryFn: () => questionsService.listMyNotebooks(),
    enabled,
  })
  const containing = useQuery({
    queryKey: questionQueryKeys.notebooksOf(questionId),
    queryFn: () => questionsService.getQuestionNotebooks(questionId),
    enabled,
  })
  return { notebooks, containing }
}

/** Se a chave é a lista de questões de um caderno (`['notebooks', id, 'questions', ...]`). */
function isNotebookQuestionList(queryKey: readonly unknown[]): boolean {
  return queryKey[0] === studentQueryKeys.notebooks[0] && queryKey[2] === 'questions'
}

/**
 * Depois de mudar um caderno: a lista de cadernos, o caderno e os cadernos da
 * questão se refazem. As questões de um caderno só ficam velhas, sem buscar: a
 * lista que o aluno resolve não muda debaixo dele (regras de Questões, §3.3 e §4.8).
 */
async function refreshNotebooks(
  queryClient: ReturnType<typeof useQueryClient>,
  questionId: string | null,
) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: studentQueryKeys.notebooks,
      predicate: (query) => !isNotebookQuestionList(query.queryKey),
    }),
    queryClient.invalidateQueries({
      queryKey: studentQueryKeys.notebooks,
      predicate: (query) => isNotebookQuestionList(query.queryKey),
      refetchType: 'none',
    }),
    questionId
      ? queryClient.invalidateQueries({ queryKey: questionQueryKeys.notebooksOf(questionId) })
      : Promise.resolve(),
  ])
}

/**
 * Acrescenta a questão a um caderno, ou tira (§3.4 de Cadernos).
 *
 * @returns A mutação.
 */
export function useToggleNotebookQuestion() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: ({
      notebookId,
      questionId,
      add,
    }: {
      notebookId: string
      questionId: string
      add: boolean
    }) =>
      add
        ? questionsService.addToNotebook(notebookId, questionId)
        : questionsService.removeFromNotebook(notebookId, questionId),
    onSuccess: (_notebook, { questionId }) => refreshNotebooks(queryClient, questionId),
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}

/**
 * Cria um caderno: com os filtros (§3.7) ou já com a questão (§4.9).
 *
 * @param onCreated - O que a tela faz com o caderno criado.
 * @returns A mutação.
 */
export function useCreateNotebook(onCreated: (notebook: NotebookView) => void) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: (payload: CreateNotebookPayload) => questionsService.createNotebook(payload),
    onSuccess: async (notebook, payload) => {
      const questionId = payload.source === 'manual' ? (payload.questionIds?.[0] ?? null) : null
      await refreshNotebooks(queryClient, questionId)
      onCreated(notebook)
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
