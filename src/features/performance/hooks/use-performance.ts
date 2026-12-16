// TanStack Query
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// Services
import performanceService from '../services/performance.service'

// Constants
import { performanceQueryKeys } from '../constants/performance-query-keys.constant'

/**
 * O Desempenho do aluno (regras de Desempenho). Os números são globais
 * (§2.1), mas os nomes das disciplinas são os do edital do curso ativo
 * (§4.18): a chave fica no recorte do curso, e a troca de curso mantém os
 * números na tela enquanto os nomes novos chegam.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param enabled - Falso enquanto o curso ativo carrega: sem isso, viriam os
 *   nomes do sistema e, logo depois, os do edital.
 * @returns A consulta.
 */
export function usePerformance(courseId: string | null, enabled = true) {
  return useQuery({
    queryKey: performanceQueryKeys.overview(courseId),
    queryFn: () => performanceService.get(courseId),
    enabled,
    placeholderData: keepPreviousData,
  })
}
