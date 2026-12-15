// React
import { useCallback, useMemo } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Mappers
import { toPagingSearch, toQuestionFilters } from '../mappers/questions-query.mapper'

// Types
import type { QuestionFilters, QuestionPaging } from '../types/questions.types'

const route = getRouteApi('/_private/questions')

/**
 * Os filtros e a página no endereço de Questões (regras de Questões, §3.4 e
 * §3.8). Mudar os filtros volta à primeira página, mantém o tamanho e entra
 * no histórico do navegador; mudar a página troca o endereço sem empilhar.
 * Tirar do endereço um filtro que o curso não tem (`keepPosition`) mantém a
 * página e a posição de um link compartilhado. O endereço com o nome antigo
 * de um filtro é reescrito pela rota, antes de chegar aqui (§3.11).
 *
 * @returns Os filtros, a chave deles, a página pedida e as trocas.
 */
export function useQuestionsSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const filtersKey = JSON.stringify(toQuestionFilters(search))
  const filters = useMemo(() => JSON.parse(filtersKey) as QuestionFilters, [filtersKey])

  const setFilters = useCallback(
    (next: QuestionFilters, options: { replace?: boolean; keepPosition?: boolean } = {}) => {
      void navigate({
        search: (previous) =>
          options.keepPosition
            ? {
                ...next,
                page: previous.page,
                pageSize: previous.pageSize,
                position: previous.position,
              }
            : { ...next, pageSize: previous.pageSize },
        replace: options.replace ?? false,
        // Os filtros são estado da tela: não levam ao topo (ADR 0001, adendo de 2026-12-16).
        resetScroll: false,
      })
    },
    [navigate],
  )

  const setPaging = useCallback(
    (paging: QuestionPaging) => {
      void navigate({
        search: (previous) => ({ ...previous, ...toPagingSearch(paging) }),
        replace: true,
      })
    },
    [navigate],
  )

  const paging = useMemo(
    () => ({ page: search.page, pageSize: search.pageSize, position: search.position }),
    [search.page, search.pageSize, search.position],
  )

  return { filters, filtersKey, paging, setFilters, setPaging }
}
