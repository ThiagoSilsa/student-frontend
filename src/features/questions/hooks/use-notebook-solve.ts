// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

const route = getRouteApi('/_private/notebooks/$notebookId')

/**
 * O caderno aberto na resolução (regras de Questões, §4.8): o id e a posição
 * do endereço, e o caderno (nome, tipo e progresso). Mudar a posição troca o
 * endereço sem empilhar.
 *
 * @returns O caderno, a posição pedida e a troca da posição.
 */
export function useNotebookSolve() {
  const { notebookId } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const notebook = useQuery({
    queryKey: studentQueryKeys.notebook(notebookId),
    queryFn: () => questionsService.getNotebook(notebookId),
  })

  const setPosition = useCallback(
    (position: number) => {
      void navigate({
        search: (previous) => ({ ...previous, position: position > 1 ? position : undefined }),
        replace: true,
      })
    },
    [navigate],
  )

  return { notebookId, notebook, position: search.position, setPosition }
}
