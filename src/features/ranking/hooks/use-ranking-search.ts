// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/_private/ranking')

/**
 * A semana do Ranking no endereço (regras de Ranking, §6). A semana em
 * andamento fica fora do endereço.
 *
 * @returns A semana escolhida e a troca.
 */
export function useRankingSearch() {
  const { week } = route.useSearch()
  const navigate = route.useNavigate()

  const setWeek = useCallback(
    (next: string | undefined) => {
      void navigate({ search: { week: next }, replace: true })
    },
    [navigate],
  )

  return { week, setWeek }
}
