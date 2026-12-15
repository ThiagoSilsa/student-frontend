// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import performanceService from '../services/performance.service'

// Constants
import { performanceQueryKeys } from '../constants/performance-query-keys.constant'

// Types
import type { SubjectPeriodRequest } from '../types/performance.types'

/**
 * A aba por disciplina e assunto no período, com a turma do curso ativo
 * (regras de Desempenho, §4.6 a §4.10). Trocar o período mantém a aba
 * anterior à vista até a nova chegar; trocar de curso busca de novo, porque a
 * chave está no recorte do curso (ADR 0002, adendo do percentil).
 *
 * @param courseId - O curso ativo, ou `null` enquanto carrega.
 * @param request - O período pedido.
 * @returns A consulta.
 */
export function usePerformanceSubjects(courseId: string | null, request: SubjectPeriodRequest) {
  const from = request.period === 'custom' ? request.from : ''
  const to = request.period === 'custom' ? request.to : ''
  return useQuery({
    queryKey: performanceQueryKeys.subjects(courseId ?? '', request.period, from, to),
    queryFn: () => performanceService.subjects(courseId ?? '', request),
    enabled: courseId !== null,
    // Só no mesmo curso: a turma de outro curso não fica à vista com o nome do novo.
    placeholderData: (previous) => (previous?.courseId === courseId ? previous : undefined),
  })
}
