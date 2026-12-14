// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Types
import type { LearnSearchParams } from '../schemas/learn-search.schema'

const route = getRouteApi('/_private/learn')

/**
 * O endereço do Aprendizado (regras de Aprendizado, §2.3, §6.1 e §7.3): o
 * assunto, o modo, o resumo a abrir e a busca.
 *
 * @returns O endereço lido e a troca, que substitui o histórico.
 */
export function useLearnSearchParams() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const update = useCallback(
    (next: LearnSearchParams) => {
      void navigate({ search: next, replace: true })
    },
    [navigate],
  )

  return { search, update }
}
