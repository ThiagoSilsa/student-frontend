// React
import { useCallback, useMemo } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Mappers
import { toQuestionFilters } from '../mappers/questions-query.mapper'

// Types
import type { QuestionFilters } from '../types/questions.types'

const route = getRouteApi('/_private/questions')

/**
 * Os filtros e a posição no endereço de Questões (regras de Questões, §3.4).
 * Mudar os filtros volta à primeira questão e entra no histórico do
 * navegador; mudar a posição troca o endereço sem empilhar. Tirar do endereço
 * um filtro que o curso não tem (`keepPosition`) mantém a posição de um link
 * compartilhado.
 *
 * @returns Os filtros, a chave deles, a posição pedida e as trocas.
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
          options.keepPosition ? { ...next, position: previous.position } : { ...next },
        replace: options.replace ?? false,
      })
    },
    [navigate],
  )

  const setPosition = useCallback(
    (position: number) => {
      void navigate({
        search: (previous) => ({ ...previous, position: position > 1 ? position : undefined }),
        replace: true,
      })
    },
    [navigate],
  )

  return { filters, filtersKey, position: search.position, setFilters, setPosition }
}
