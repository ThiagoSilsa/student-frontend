// React
import { useCallback, useEffect, useMemo } from 'react'

// Router
import { getRouteApi, useRouterState } from '@tanstack/react-router'

// Lib
import { LEGACY_QUESTION_FILTER_KEYS } from '#/shared/lib/question-filter-lists.lib'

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
 * de um filtro (`?topicId=…`, de antes da D36) é reescrito no formato novo,
 * sem entrar no histórico (§3.11).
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

  // O endereço cru, antes da leitura: se ainda tem um nome antigo (§3.11).
  const hasLegacyNames = useRouterState({
    select: (state) =>
      Object.keys(state.location.search).some((name) =>
        Object.hasOwn(LEGACY_QUESTION_FILTER_KEYS, name),
      ),
  })
  useEffect(() => {
    if (hasLegacyNames) setFilters(filters, { replace: true, keepPosition: true })
  }, [hasLegacyNames, filters, setFilters])

  const paging = useMemo(
    () => ({ page: search.page, pageSize: search.pageSize, position: search.position }),
    [search.page, search.pageSize, search.position],
  )

  return { filters, filtersKey, paging, setFilters, setPaging }
}
