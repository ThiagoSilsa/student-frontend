// React
import { useCallback, useMemo } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

// Mappers
import { toPagingSearch } from '../mappers/questions-query.mapper'

// Types
import type { QuestionPaging } from '../types/questions.types'

const route = getRouteApi('/_private/notebooks/$notebookId')

/**
 * O caderno aberto na resolução (regras de Questões, §4.8; regras de
 * Cadernos, §4.7): o id, a questão sozinha (§4.15) e a página do endereço, e
 * o caderno (nome, tipo e progresso). Mudar a página troca o endereço sem
 * empilhar.
 *
 * @returns O caderno, a questão sozinha, a página pedida e a troca da página.
 */
export function useNotebookSolve() {
  const { notebookId } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const notebook = useQuery({
    queryKey: studentQueryKeys.notebook(notebookId),
    queryFn: () => questionsService.getNotebook(notebookId),
  })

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

  return { notebookId, questionId: search.questionId ?? null, notebook, paging, setPaging }
}
