// React
import { useCallback, useMemo } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Mappers
import { toPagingSearch, toQuestionFilters } from '../mappers/questions-query.mapper'

// Constants
import {
  KEEP_SCROLL_NAVIGATION,
  KEEP_SCROLL_PUSH_NAVIGATION,
} from '#/shared/constants/screen-state-navigation.constant'

// Types
import type { QuestionFilters, QuestionPaging, QuestionScope } from '../types/questions.types'

/** Como gravar os filtros no endereço. */
type SetFiltersOptions = {
  /** Substitui o endereço, sem entrar no histórico. */
  replace?: boolean
  /** Mantém a página, o tamanho e a posição (um filtro que o recorte não tem saiu). */
  keepPosition?: boolean
  /** Troca o escopo (§3.16); sem ele, fica o do endereço. */
  scope?: QuestionScope
}

const route = getRouteApi('/_private/questions')

/**
 * Os filtros, o escopo e a página no endereço de Questões (regras de
 * Questões, §3.4, §3.8 e §3.16). Mudar os filtros ou o escopo volta à
 * primeira página, mantém o tamanho e entra no histórico do navegador; mudar
 * a página troca o endereço sem empilhar. Tirar do endereço um filtro que o
 * curso não tem (`keepPosition`) mantém a página e a posição de um link
 * compartilhado. O endereço com o nome antigo de um filtro é reescrito pela
 * rota, antes de chegar aqui (§3.11). O escopo fica no endereço só em "Todas
 * as questões".
 *
 * @returns Os filtros, a chave deles, o escopo pedido, a página pedida e as trocas.
 */
export function useQuestionsSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const filtersKey = JSON.stringify(toQuestionFilters(search))
  const filters = useMemo(() => JSON.parse(filtersKey) as QuestionFilters, [filtersKey])

  const setFilters = useCallback(
    (next: QuestionFilters, options: SetFiltersOptions = {}) => {
      void navigate({
        search: (previous) => {
          const scope = options.scope ?? previous.scope ?? 'course'
          // §3.16: "Meu curso" é o padrão e fica fora do endereço.
          const kept = { ...next, scope: scope === 'all' ? scope : undefined }
          return options.keepPosition
            ? {
                ...kept,
                page: previous.page,
                pageSize: previous.pageSize,
                position: previous.position,
              }
            : { ...kept, pageSize: previous.pageSize }
        },
        // Os filtros são estado da tela: não levam ao topo (ADR 0001, adendo de 2026-12-16).
        ...(options.replace ? KEEP_SCROLL_NAVIGATION : KEEP_SCROLL_PUSH_NAVIGATION),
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

  return { filters, filtersKey, scope: search.scope, paging, setFilters, setPaging }
}
