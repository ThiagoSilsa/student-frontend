// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { courseListSchema, meSchema } from '#/shared/schemas/student-profile.schema'

// Types
import type { CourseList, Me } from '#/shared/types/student-profile.types'

/**
 * O catálogo de cursos e a escolha dos cursos do aluno (regras de cursos e
 * recorte, §5.1 e §5.5). Não conhece React.
 */
class CoursesService {
  /**
   * O catálogo de cursos.
   *
   * @returns Todos os cursos, com o tamanho do conteúdo de cada um.
   */
  async listCourses(): Promise<CourseList> {
    return courseListSchema.parse(
      await baseController.makeRequest({ endpoint: '/courses', method: 'GET' }),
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
