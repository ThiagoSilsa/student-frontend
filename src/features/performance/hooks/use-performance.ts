// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import performanceService from '../services/performance.service'

// Constants
import { performanceQueryKeys } from '../constants/performance-query-keys.constant'

/**
 * O Desempenho do aluno (regras de Desempenho). A chave fica fora do recorte
 * do curso: trocar de curso não busca de novo (§2.1).
 *
 * @returns A consulta.
 */
export function usePerformance() {
  return useQuery({
    queryKey: performanceQueryKeys.all,
    queryFn: () => performanceService.get(),
  })
}
