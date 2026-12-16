// React
import { useCallback, useMemo, useState } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Lib
import { fromCivilDate, toCivilDate } from '#/shared/lib/civil-date.lib'
import { toggleOpenGroup } from '#/shared/lib/open-groups.lib'
import { requestedOpenIds } from '../lib/performance.lib'
import { subjectPeriodRequest } from '../lib/subject-period.lib'

// Constants
import { DEFAULT_SUBJECT_PERIOD } from '../constants/performance.constants'
import { KEEP_SCROLL_NAVIGATION } from '#/shared/constants/screen-state-navigation.constant'

// Types
import type { CustomPeriod } from '#/shared/components/period-filter'
import type {
  EvolutionPeriod,
  PerformanceTab,
  SubjectPeriod,
  SubjectSort,
} from '../types/performance.types'

const route = getRouteApi('/_private/performance')

/**
 * A vista do Desempenho no endereço (regras de Desempenho, §9): a aba, o
 * período, as disciplinas abertas e a ordenação da aba por disciplina e
 * assunto (§4.6, §4.8 e §4.11) e o agrupamento da evolução (§5.1), com o padrão fora do endereço.
 *
 * O primeiro clique do calendário do personalizado fica aqui, e não no
 * endereço, como no `usePeriodSearch` de `shared/components/period-filter`:
 * só o par completo vai para o endereço, e até lá a aba segue no padrão.
 *
 * @returns A vista e as trocas.
 */
export function usePerformanceSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const [pendingStart, setPendingStart] = useState<Date | null>(null)

  const setTab = useCallback(
    (tab: PerformanceTab) => {
      void navigate({
        search: (prev) => ({ ...prev, tab: tab === 'subjects' ? undefined : tab }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )
  const setGroupBy = useCallback(
    (groupBy: EvolutionPeriod) => {
      void navigate({
        search: (prev) => ({ ...prev, groupBy: groupBy === 'day' ? undefined : groupBy }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )
  const setPeriod = useCallback(
    (period: SubjectPeriod) => {
      setPendingStart(null)
      void navigate({
        search: (prev) => ({
          ...prev,
          period: period === DEFAULT_SUBJECT_PERIOD ? undefined : period,
          // Sair do personalizado descarta os dias dele (§4.6).
          ...(period === 'custom' ? {} : { from: undefined, to: undefined }),
        }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )
  /** Cada clique no calendário: só o par completo vai para o endereço (§4.6). */
  const setCustomPeriod = useCallback(
    (range: CustomPeriod | undefined) => {
      const { from, to } = range ?? {}
      if (!from) {
        setPendingStart(null)
        void navigate({
          search: (prev) => ({ ...prev, from: undefined, to: undefined }),
          ...KEEP_SCROLL_NAVIGATION,
        })
        return
      }
      const sameDay = to !== undefined && toCivilDate(to) === toCivilDate(from)
      const bounded = search.from !== undefined && search.to !== undefined
      if (to === undefined || (sameDay && !pendingStart && !bounded)) {
        setPendingStart(from)
        return
      }
      setPendingStart(null)
      void navigate({
        search: (prev) => ({ ...prev, from: toCivilDate(from), to: toCivilDate(to) }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate, pendingStart, search.from, search.to],
  )
  /** Abre a disciplina fechada, ou fecha a aberta (§4.8); o link antigo sai do endereço. */
  const toggleDiscipline = useCallback(
    (disciplineId: string, openIds: readonly string[]) => {
      void navigate({
        search: (prev) => ({
          ...prev,
          open: toggleOpenGroup(openIds, disciplineId),
          disciplineId: undefined,
        }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )

  /** A ordenação da tabela (§4.11); nula sai do endereço. */
  const setSort = useCallback(
    (sort: SubjectSort) => {
      void navigate({
        search: (prev) => ({ ...prev, sort: sort?.key, dir: sort?.direction }),
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )

  const period = search.period ?? DEFAULT_SUBJECT_PERIOD
  // Sem direção no endereço, a coluna vale do maior para o menor, o primeiro clique (§4.11).
  const sort = useMemo<SubjectSort>(
    () => (search.sort ? { key: search.sort, direction: search.dir ?? 'desc' } : null),
    [search.sort, search.dir],
  )
  const customPeriod = useMemo<CustomPeriod>(
    () => ({
      from: search.from ? fromCivilDate(search.from) : (pendingStart ?? undefined),
      to: search.to ? fromCivilDate(search.to) : undefined,
    }),
    [search.from, search.to, pendingStart],
  )
  const request = useMemo(
    () => subjectPeriodRequest({ period: search.period, from: search.from, to: search.to }),
    [search.period, search.from, search.to],
  )

  return {
    tab: search.tab ?? 'subjects',
    groupBy: search.groupBy ?? 'day',
    period,
    customPeriod,
    /** O que a aba pede ao servidor: o personalizado pela metade pede o padrão. */
    request,
    requestedOpen: requestedOpenIds(search),
    sort,
    setSort,
    setTab,
    setGroupBy,
    setPeriod,
    setCustomPeriod,
    toggleDiscipline,
  }
}
