// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import coursesService from '../services/courses.service'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * O catálogo de cursos, para a escolha de cursos (regras de cursos e recorte, §5.5).
 *
 * @returns A consulta do catálogo.
 */
export function useCourseCatalog() {
  return useQuery({
    queryKey: studentQueryKeys.courseCatalog,
    queryFn: () => coursesService.listCourses(),
    select: (list) => list.data,
    staleTime: 5 * 60_000,
  })
}
