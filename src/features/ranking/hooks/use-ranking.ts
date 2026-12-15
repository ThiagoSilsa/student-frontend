// TanStack Query
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// Services
import rankingService from '../services/ranking.service'

// Constants
import { rankingQueryKeys } from '../constants/ranking-query-keys.constant'

/**
 * O ranking de uma semana no curso ativo (regras de Ranking). Ao trocar de
 * semana, o ranking anterior fica na tela até o novo chegar.
 *
 * @param courseId - O curso ativo, ou `null` sem curso: a consulta não roda (§2.3).
 * @param week - A semana escolhida, ou nada para a em andamento.
 * @returns A consulta.
 */
export function useRanking(courseId: string | null, week: string | undefined) {
  return useQuery({
    queryKey: rankingQueryKeys.week(courseId ?? '', week),
    queryFn: () => rankingService.get(courseId ?? '', week),
    enabled: courseId !== null,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === courseId ? keepPreviousData(previous) : undefined,
  })
}
