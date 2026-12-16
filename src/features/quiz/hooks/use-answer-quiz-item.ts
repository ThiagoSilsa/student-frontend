// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import quizService from '../services/quiz.service'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Types
import type { QuizCorrection } from '../types/quiz.types'

/** O pedaço que toda chave do Quiz tem (`quizQueryKeys.scope`). */
const QUIZ_KEY_SEGMENT = 'quizzes'

/** O que a resposta leva. */
type AnswerVariables = { itemId: string; answer: string }

/**
 * Responde um item do quiz na confirmação (regras de Quiz, §5.2 e §5.6).
 *
 * O que depende do histórico do quiz (a lista e o quiz, em qualquer curso,
 * e depois o Desempenho) fica velho; a lista e o quiz da tela se refazem. A
 * rodada é estado da página e não muda com a busca nova (§5.5).
 *
 * @param quizId - O quiz.
 * @param onAnswered - O que a tela faz com a correção.
 * @returns A mutação.
 */
export function useAnswerQuizItem(
  quizId: string,
  onAnswered: (correction: QuizCorrection) => void,
) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: (variables: AnswerVariables) => quizService.answer(quizId, variables),
    onSuccess: async (correction) => {
      onAnswered(correction)
      await queryClient.invalidateQueries({ refetchType: 'none' })
      // As chaves do Quiz de qualquer curso: o histórico é global (§6.1).
      await queryClient.invalidateQueries({
        predicate: (query) => query.queryKey.includes(QUIZ_KEY_SEGMENT),
      })
    },
    // §8: o aviso aparece e o item continua sem resposta.
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
