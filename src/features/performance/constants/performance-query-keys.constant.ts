// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta do Desempenho. A página é global, fora do recorte do
 * curso (regras de Desempenho, §2.1; ADR 0002, adendo do Desempenho); a aba
 * por disciplina e assunto depende do curso só pela posição na turma, e fica
 * no recorte dele, com o período (§4.6 e §4.9; adendo do percentil). Sem
 * curso (`null`), fica no recorte "sem curso" (§4.15).
 */
export const performanceQueryKeys = {
  all: ['performance'] as const,
  subjects: (courseId: string | null, period: string, from: string, to: string) =>
    [
      ...studentQueryKeys.courseScope(courseId),
      'performance',
      'subjects',
      period,
      from,
      to,
    ] as const,
}
