// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import quizService from '../services/quiz.service'

// Constants
import { quizQueryKeys } from '../constants/quiz-query-keys.constant'

/**
 * Os quizzes do curso ativo (regras de Quiz, §2).
 *
 * @param courseId - O curso ativo, ou `null` enquanto carrega.
 * @returns A consulta.
 */
export function useQuizList(courseId: string | null) {
  return useQuery({
    queryKey: quizQueryKeys.list(courseId ?? ''),
    queryFn: () => quizService.list(courseId ?? ''),
    enabled: courseId !== null,
  })
}

/**
 * O quiz no curso ativo, sem as respostas (§4).
 *
 * @param courseId - O curso ativo, ou `null` enquanto carrega.
 * @param quizId - O quiz.
 * @returns A consulta.
 */
export function useQuizDetail(courseId: string | null, quizId: string) {
  return useQuery({
    queryKey: quizQueryKeys.detail(courseId ?? '', quizId),
    queryFn: () => quizService.get(quizId, courseId ?? ''),
    enabled: courseId !== null,
  })
}
