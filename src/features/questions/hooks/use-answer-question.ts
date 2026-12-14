// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Types
import type { AnswerQuestionResult, SolveOrigin } from '../types/questions.types'

/** O que a resposta leva. */
type AnswerVariables = { questionId: string; choiceIndex: number; origin: SolveOrigin }

/**
 * Responde a questão (regras de Questões, §4.5 e §10).
 *
 * As consultas que dependem das respostas (Início e, depois, Desempenho e
 * Cadernos) ficam marcadas como velhas, sem buscar de novo: refazem-se quando
 * a tela delas abrir. Só o histórico e a estatística da questão se refazem na
 * hora (ADR 0002, adendo de Questões).
 *
 * @param onAnswered - O que a tela faz com a correção.
 * @returns A mutação.
 */
export function useAnswerQuestion(
  onAnswered: (variables: AnswerVariables, result: AnswerQuestionResult) => void,
) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: ({ questionId, choiceIndex, origin }: AnswerVariables) =>
      questionsService.answer(questionId, { choiceIndex, origin }),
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
      ])
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
