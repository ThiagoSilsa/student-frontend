// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import homeService from '../services/home.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * O Início do curso ativo. A chave começa pelo curso: trocar de curso busca
 * o Início do novo (ADR 0002, adendo de 2026-12-14).
 *
 * @param courseId - O curso ativo, ou `null` enquanto ele carrega.
 * @returns A consulta do Início.
 */
export function useHomeSummary(courseId: string | null) {
  return useQuery({
    queryKey: [...studentQueryKeys.courseScope(courseId ?? ''), 'home'],
    queryFn: () => homeService.getSummary(courseId ?? ''),
    enabled: courseId !== null,
  })
}
