// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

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
import type { AnswerQuestionResult, SolveOrigin } from '../types/questions.types'

/** O que a resposta leva: no caderno, o caderno (regras de Questões, §4.8). */
type AnswerVariables = {
  questionId: string
  choiceIndex: number
  origin: SolveOrigin
  notebookId?: string
}

/**
 * Responde a questão (regras de Questões, §4.5 e §10). Com várias questões na
 * página (§4.10), mais de uma resposta pode estar a caminho: o que a tela faz
 * com cada uma vem pelos callbacks da mutação, que valem para todas as
 * chamadas, e não só para a última.
 *
 * As consultas que dependem das respostas (Início e, depois, Desempenho e
 * Cadernos) ficam marcadas como velhas, sem buscar de novo: refazem-se quando
 * a tela delas abrir. Só o histórico e a estatística da questão se refazem na
 * hora (ADR 0002, adendo de Questões), e, no caderno, o progresso dele.
 *
 * @param onAnswered - O que a tela faz com a correção.
 * @param onSettled - O que a tela faz quando a resposta chega ou falha.
 * @returns A mutação.
 */
export function useAnswerQuestion(
  onAnswered: (variables: AnswerVariables, result: AnswerQuestionResult) => void,
  onSettled?: (variables: AnswerVariables) => void,
) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: ({ questionId, ...payload }: AnswerVariables) =>
      questionsService.answer(questionId, payload),
    onSuccess: async (result, variables) => {
      onAnswered(variables, result)
      await queryClient.invalidateQueries({ refetchType: 'none' })
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: questionQueryKeys.history(variables.questionId),
        }),
        queryClient.invalidateQueries({
          queryKey: questionQueryKeys.statistics(variables.questionId),
        }),
        // No caderno, o progresso do título se refaz; a lista dele, não (§4.8).
        variables.notebookId
          ? queryClient.invalidateQueries({
              queryKey: studentQueryKeys.notebook(variables.notebookId),
              exact: true,
            })
          : Promise.resolve(),
      ])
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
    onSettled: (_data, _error, variables) => {
      onSettled?.(variables)
    },
  })
}
