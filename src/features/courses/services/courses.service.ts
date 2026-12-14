// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { courseListSchema, meSchema } from '#/shared/schemas/student-profile.schema'

// Constants
import { COURSE_PAGE_SIZE } from '../constants/courses.constants'

// Types
import type { CourseList, Me } from '#/shared/types/student-profile.types'

/**
 * O catálogo de cursos e a escolha dos cursos do aluno (regras de cursos e
 * recorte, §5.1 e §5.5). Não conhece React.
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

  /**
   * Troca os cursos do aluno (§5.1 e §5.3).
   *
   * @param courseIds - Os cursos escolhidos, ao menos um, na ordem em que o aluno entrou neles.
   * @returns O aluno, com os cursos e o curso ativo novos.
   */
  async updateMyCourses(courseIds: string[]): Promise<Me> {
    return meSchema.parse(
      await baseController.makeRequest({
        endpoint: '/me/courses',
        method: 'PUT',
        body: { courseIds },
      }),
    )
  }
}

const coursesService = new CoursesService()
export default coursesService
