// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * As chaves de consulta do Ranking: do recorte do curso, porque o ranking é
 * do curso (regras de Ranking, §2.1). Trocar de curso busca de novo.
 */
export const rankingQueryKeys = {
  week: (courseId: string, week: string | undefined) =>
    [...studentQueryKeys.courseScope(courseId), 'ranking', week ?? 'current'] as const,
}
