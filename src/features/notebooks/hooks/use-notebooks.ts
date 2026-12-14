// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import notebooksService from '../services/notebooks.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * Os cadernos do aluno, dos dois tipos (regras de Cadernos, §6). São globais:
 * a chave fica fora do recorte do curso (ADR 0004).
 *
 * @returns A consulta.
 */
export function useNotebooks() {
  return useQuery({
    queryKey: studentQueryKeys.notebookList(),
    queryFn: () => notebooksService.list(),
  })
}
