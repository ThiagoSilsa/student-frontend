// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

/**
 * As opções dos filtros no curso ativo (regras de Questões, §3.1).
 *
 * @param courseId - O curso ativo, ou `null` enquanto ele carrega.
 * @returns A consulta das opções.
 */
export function useQuestionFilterOptions(courseId: string | null) {
  return useQuery({
    queryKey: questionQueryKeys.filterOptions(courseId ?? ''),
    queryFn: () => questionsService.getFilterOptions(courseId ?? ''),
    enabled: courseId !== null,
  })
}
