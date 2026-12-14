// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Lib
import { resolveAccountSection } from '../lib/account.lib'

// Types
import type { AccountSection } from '../types/account.types'

const route = getRouteApi('/_private/account')

/**
 * A seção de Minha conta no endereço (regras de conta e privacidade, §2.1).
 *
 * @returns A seção aberta e a troca.
 */
export function useAccountSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const setSection = useCallback(
    (section: AccountSection) => {
      void navigate({ search: { section: section === 'profile' ? undefined : section } })
    },
    [navigate],
  )

  return { section: resolveAccountSection(search.section), setSection }
}
