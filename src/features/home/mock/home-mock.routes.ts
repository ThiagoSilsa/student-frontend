// Mocks
import { jsonResponse, mockRoute, realNowIso, registerMockRoutes } from '#/shared/mocks'
import {
  buildCrowdWeeklyScores,
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
  settleExpiredMockExamDrafts,
} from '#/shared/mocks/demo-world'

// Lib
import { brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'

// Local
import { buildHomeSummary } from './home-mock.lib'

/*
  O Início do aluno (regras do Início): `GET /me/home?courseId=`, com o curso
  opcional (§2.6). É o contrato do `student-backend` para o endpoint (ADR 0001,
  decisão 4; ADR 0002, adendo de 2026-12-16).
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Registra a rota do Início no router de mocks. */
export function registerHomeMockRoutes(): void {
  registerMockRoutes([
    mockRoute('GET', '/me/home', ({ query }) => {
      // O curso é opcional: sem ele, o Início do aluno sem curso (§2.6).
      const courseId = query.get('courseId')
      const world = getDemoWorld()
      const student = readDemoStudent()
      if (courseId !== null) {
        if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)
        if (!world.catalog.courses.some((course) => course.id === courseId)) {
          return refuse('CURSO_NAO_ENCONTRADO', 404)
        }
        // O Início é o de um dos cursos do aluno (regras de cursos e recorte, §5.2).
        if (!student.courseIds.includes(courseId)) {
          return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
        }
      }

      // Simulado vencido entra no prazo antes de contar (regras de Simulados,
      // §4.5). O Início inteiro conta no relógio real (§9.1, D56).
      const now = new Date(realNowIso())
      settleExpiredMockExamDrafts(now)
      return jsonResponse(
        buildHomeSummary({
          catalog: world.catalog,
          mockExams: world.mockExams,
          activity: readDemoActivity(),
          crowdScores:
            courseId === null
              ? []
              : buildCrowdWeeklyScores({
                  catalog: world.catalog,
                  courseId,
                  weekKey: brasiliaWeekKey(now),
                  now,
                }),
          courseId,
          now,
          preferences: student.preferences,
        }),
      )
    }),
  ])
}
