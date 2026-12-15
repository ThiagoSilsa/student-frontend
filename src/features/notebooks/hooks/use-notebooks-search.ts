// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Lib
import { resolveNotebookTab } from '../lib/notebook-tabs.lib'

// Types
import type { NotebookTab } from '../types/notebooks.types'

// Constants
import { KEEP_SCROLL_NAVIGATION } from '#/shared/constants/screen-state-navigation.constant'

const route = getRouteApi('/_private/notebooks/')

/**
 * A aba de Cadernos no endereço (regras de Cadernos, §6.1).
 *
 * @returns A aba aberta e a troca.
 */
export function useNotebooksSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const setTab = useCallback(
    (tab: NotebookTab) => {
      void navigate({
        search: { tab: tab === 'mine' ? undefined : tab },
        ...KEEP_SCROLL_NAVIGATION,
      })
    },
    [navigate],
  )

  return { tab: resolveNotebookTab(search.tab), setTab }
}
