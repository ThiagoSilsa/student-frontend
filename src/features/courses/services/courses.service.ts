// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { courseListSchema } from '#/shared/schemas/student-profile.schema'

// Constants
import { COURSE_PAGE_SIZE } from '../constants/courses.constants'

// Types
import type { CourseList } from '#/shared/types/student-profile.types'

/**
 * O catálogo de cursos (regras de cursos e recorte, §5.5 e §5.9). Gravar a
 * escolha é do serviço do aluno, em `shared` (ADR 0006, decisão 5). Não
 * conhece React.
 */
class CoursesService {
  /**
   * Uma página da busca no catálogo de cursos (§5.9).
   *
   * @param params - O que o aluno digitou e a página, contada a partir de 1.
   * @returns Os cursos da página, com o tamanho do conteúdo, e o total encontrado.
   */
  async listCourses({
    search = '',
    page = 1,
  }: { search?: string; page?: number } = {}): Promise<CourseList> {
    const query = new URLSearchParams()
    if (search.trim()) query.set('search', search.trim())
    query.set('limit', String(COURSE_PAGE_SIZE))
    query.set('offset', String((Math.max(1, page) - 1) * COURSE_PAGE_SIZE))
    return courseListSchema.parse(
      await baseController.makeRequest({ endpoint: `/courses?${query.toString()}`, method: 'GET' }),
    )
  }
}

const coursesService = new CoursesService()
export default coursesService
