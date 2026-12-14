// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta de Simulados. A lista é do curso (começa pelo recorte
 * dele); o simulado e a tentativa são pelo id.
 */
export const mockExamQueryKeys = {
  list: (courseId: string) => [...studentQueryKeys.courseScope(courseId), 'mock-exams'] as const,
  detail: (mockExamId: string) => ['mock-exams', mockExamId] as const,
  attempt: (attemptId: string) => ['mock-exam-attempts', attemptId] as const,
}
