// Constants
import { COURSE_SCOPE_KEY, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta de Simulados. A lista é do curso (começa pelo recorte
 * dele); o simulado e a tentativa são pelo id, mas também ficam sob o prefixo
 * do recorte: o que a tela mostra deles depende dos cursos do aluno (o
 * resultado de um curso deixado é só leitura, regras de Simulados, §2.4), e
 * mudar os cursos invalida o prefixo de uma vez.
 */
export const mockExamQueryKeys = {
  list: (courseId: string) => [...studentQueryKeys.courseScope(courseId), 'mock-exams'] as const,
  detail: (mockExamId: string) => [...COURSE_SCOPE_KEY, 'mock-exams', mockExamId] as const,
  attempt: (attemptId: string) => [...COURSE_SCOPE_KEY, 'mock-exam-attempts', attemptId] as const,
}
