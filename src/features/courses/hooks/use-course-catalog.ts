// TanStack Query
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// Services
import coursesService from '../services/courses.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * Uma página da busca no catálogo de cursos, para a escolha de cursos (regras
 * de cursos e recorte, §5.5 e §5.9). Enquanto a página nova carrega, a
 * anterior fica na tela.
 *
 * @param search - O que o aluno digitou, já com o atraso da digitação.
 * @param page - A página, contada a partir de 1.
 * @returns A consulta, com os cursos da página e o total encontrado.
 */
export function useCourseCatalog(search: string, page: number) {
  const term = search.trim()
  return useQuery({
    queryKey: [...studentQueryKeys.courseCatalog, { search: term, page }],
    queryFn: () => coursesService.listCourses({ search: term, page }),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })
}
