// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import mockExamsService from '../services/mock-exams.service'

// Constants
import { mockExamQueryKeys } from '../constants/mock-exams-query-keys.constant'

/**
 * Os simulados do curso ativo (regras de Simulados, §2).
 *
 * @param courseId - O curso ativo, ou `null` sem curso: a consulta não roda (§2.3).
 * @returns A consulta.
 */
export function useMockExamList(courseId: string | null) {
  return useQuery({
    queryKey: mockExamQueryKeys.list(courseId ?? ''),
    queryFn: () => mockExamsService.list(courseId ?? ''),
    enabled: courseId !== null,
  })
}

/**
 * O simulado, com as regras e as tentativas (§3 e §8).
 *
 * @param mockExamId - O simulado.
 * @returns A consulta.
 */
export function useMockExam(mockExamId: string) {
  return useQuery({
    queryKey: mockExamQueryKeys.detail(mockExamId),
    queryFn: () => mockExamsService.get(mockExamId),
  })
}

/**
 * A tentativa: a prova ou o resultado (§4 e §7).
 *
 * @param attemptId - A tentativa.
 * @returns A consulta.
 */
export function useMockExamAttempt(attemptId: string) {
  return useQuery({
    queryKey: mockExamQueryKeys.attempt(attemptId),
    queryFn: () => mockExamsService.getAttempt(attemptId),
    // A prova não se refaz sozinha ao voltar à janela: a marcação na tela é a do aluno.
    refetchOnWindowFocus: false,
  })
}
