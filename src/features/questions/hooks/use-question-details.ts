// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

/**
 * A estatística da questão, pedida só depois da resposta (regras de
 * Questões, §5.3 e §7).
 *
 * @param questionId - A questão.
 * @param enabled - Se o aluno já respondeu.
 * @returns A consulta.
 */
export function useQuestionStatistics(questionId: string, enabled: boolean) {
  return useQuery({
    queryKey: questionQueryKeys.statistics(questionId),
    queryFn: () => questionsService.getStatistics(questionId),
    enabled,
  })
}

/**
 * O histórico do aluno na questão (§8).
 *
 * @param questionId - A questão.
 * @returns A consulta.
 */
export function useQuestionHistory(questionId: string) {
  return useQuery({
    queryKey: questionQueryKeys.history(questionId),
    queryFn: () => questionsService.getHistory(questionId),
  })
}

/**
 * Os comentários visíveis da questão (§6.1).
 *
 * @param questionId - A questão.
 * @returns A consulta.
 */
export function useQuestionComments(questionId: string) {
  return useQuery({
    queryKey: questionQueryKeys.comments(questionId),
    queryFn: () => questionsService.listComments(questionId),
  })
}
