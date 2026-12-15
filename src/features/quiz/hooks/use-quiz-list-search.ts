// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Constants
import { KEEP_SCROLL_NAVIGATION } from '#/shared/constants/screen-state-navigation.constant'

const route = getRouteApi('/_private/quiz/')

/**
 * A disciplina escolhida na lista de quizzes (regras de Quiz, §2.4): lida do
 * endereço, e a troca, que substitui o histórico.
 *
 * @returns A disciplina do endereço e a troca (`undefined` é "Todos").
 */
export function useQuizListSearch() {
  const { disciplineId } = route.useSearch()
  const navigate = route.useNavigate()

  const setDisciplineId = useCallback(
    (next: string | undefined) => {
      void navigate({ search: next ? { disciplineId: next } : {}, ...KEEP_SCROLL_NAVIGATION })
    },
    [navigate],
  )

  return { disciplineId, setDisciplineId }
}
