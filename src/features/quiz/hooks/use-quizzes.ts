// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import quizService from '../services/quiz.service'

// Constants
import { quizQueryKeys } from '../constants/quiz-query-keys.constant'

/**
 * Os quizzes do curso ativo, ou todos sem curso (regras de Quiz, §2 e §2.6).
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @returns A consulta.
 */
export function useQuizList(courseId: string | null) {
  return useQuery({
    queryKey: quizQueryKeys.list(courseId),
    queryFn: () => quizService.list(courseId),
  })
}

/**
 * O quiz no curso ativo, ou em qualquer curso sem curso, sem as respostas
 * (§4 e §2.6).
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param quizId - O quiz.
 * @returns A consulta.
 */
export function useQuizDetail(courseId: string | null, quizId: string) {
  return useQuery({
    queryKey: quizQueryKeys.detail(courseId, quizId),
    queryFn: () => quizService.get(quizId, courseId),
  })
}
