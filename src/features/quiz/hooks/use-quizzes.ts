// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import quizService from '../services/quiz.service'

// Constants
import { quizQueryKeys } from '../constants/quiz-query-keys.constant'

/**
 * Os quizzes do curso ativo (regras de Quiz, §2). Sem curso, a página mostra
 * o estado de escolher curso e nem pede (§2.7).
 *
 * @param courseId - O curso ativo.
 * @returns A consulta.
 */
export function useQuizList(courseId: string) {
  return useQuery({
    queryKey: quizQueryKeys.list(courseId),
    queryFn: () => quizService.list(courseId),
  })
}

/**
 * O quiz no curso ativo, sem as respostas (§4).
 *
 * @param courseId - O curso ativo.
 * @param quizId - O quiz.
 * @returns A consulta.
 */
export function useQuizDetail(courseId: string, quizId: string) {
  return useQuery({
    queryKey: quizQueryKeys.detail(courseId, quizId),
    queryFn: () => quizService.get(quizId, courseId),
  })
}
