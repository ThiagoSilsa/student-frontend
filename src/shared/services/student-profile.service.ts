// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { courseListSchema, meSchema } from '#/shared/schemas/student-profile.schema'

// Types
import type { CourseList, Me } from '#/shared/types/student-profile.types'

/**
 * O aluno logado, os cursos dele e o curso ativo (regras de cursos e recorte,
 * §5). Fica no shared porque o contexto do app, a barra lateral e as telas
 * recortadas pelo curso dependem dele. Não conhece React.
 *
 * As respostas passam pelo schema: um contrato quebrado falha aqui, e não
 * numa tela que lê um campo ausente.
 */
class StudentProfileService {
  /**
   * O aluno logado.
   *
   * @returns Nome, cursos e curso ativo.
   */
  async getMe(): Promise<Me> {
    return meSchema.parse(await baseController.makeRequest({ endpoint: '/me', method: 'GET' }))
  }

  /**
   * Os cursos do aluno, na ordem em que ele entrou neles.
   *
   * @returns Os cursos, com o tamanho do conteúdo de cada um.
   */
  async listMyCourses(): Promise<CourseList> {
    return courseListSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/courses', method: 'GET' }),
    )
  }

  /**
   * Troca os cursos do aluno (§5.1 e §5.3). Mora aqui porque a escolha de
   * cursos e Minha conta a usam (ADR 0006, decisão 5).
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

  /**
   * Troca o curso ativo (§5.2).
   *
   * @param courseId - Um dos cursos do aluno.
   * @returns O aluno, com o curso ativo novo.
   */
  async setActiveCourse(courseId: string): Promise<Me> {
    return meSchema.parse(
      await baseController.makeRequest({
        endpoint: '/me/active-course',
        method: 'PUT',
        body: { courseId },
      }),
    )
  }
}

const studentProfileService = new StudentProfileService()
export default studentProfileService
