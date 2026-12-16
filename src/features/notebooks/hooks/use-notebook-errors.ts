// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import notebooksService from '../services/notebooks.service'

// Constants
import { NO_COURSE_SCOPE, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * O caderno de erros e as questões dele, da mais errada à menos errada
 * (regras de Cadernos, §5.7 a §5.9). O caderno usa a mesma chave da
 * resolução; as questões dependem do curso ativo, que conta "Resolver o
 * assunto" (sem curso, sobre o catálogo inteiro; §5.11).
 *
 * @param notebookId - O caderno.
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param courseLoading - Se o curso ativo ainda carrega: as questões esperam por ele.
 * @returns O caderno e as questões.
 */
export function useNotebookErrors(
  notebookId: string,
  courseId: string | null,
  courseLoading: boolean,
) {
  const notebook = useQuery({
    queryKey: studentQueryKeys.notebook(notebookId),
    queryFn: () => notebooksService.get(notebookId),
  })
  const errors = useQuery({
    queryKey: [
      ...studentQueryKeys.notebook(notebookId),
      'errors',
      courseId ?? NO_COURSE_SCOPE,
    ] as const,
    queryFn: () => notebooksService.errors(notebookId, courseId),
    enabled: !courseLoading && notebook.data?.kind === 'weekly_errors',
  })
  return { notebook, errors }
}
