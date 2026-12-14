// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Types
import type { EvolutionPeriod, PerformanceTab } from '../types/performance.types'

const route = getRouteApi('/_private/performance')

/**
 * A vista do Desempenho no endereço (regras de Desempenho, §9): a aba, a
 * disciplina e o período, com o padrão fora do endereço.
 *
 * @returns A vista e as trocas.
 */
export function usePerformanceSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const setTab = useCallback(
    (tab: PerformanceTab) => {
      void navigate({
        search: (prev) => ({ ...prev, tab: tab === 'subjects' ? undefined : tab }),
        replace: true,
      })
    },
    [navigate],
  )
  const setDisciplineId = useCallback(
    (disciplineId: string | undefined) => {
      void navigate({ search: (prev) => ({ ...prev, disciplineId }), replace: true })
    },
    [navigate],
  )
  const setPeriod = useCallback(
    (period: EvolutionPeriod) => {
      void navigate({
        search: (prev) => ({ ...prev, period: period === 'day' ? undefined : period }),
        replace: true,
      })
    },
    [navigate],
  )

  return {
    tab: search.tab ?? 'subjects',
    disciplineId: search.disciplineId,
    period: search.period ?? 'day',
    setTab,
    setDisciplineId,
    setPeriod,
  }
}
