// Mocks
import { demoNow, jsonResponse, mockRoute, realNowIso, registerMockRoutes } from '#/shared/mocks'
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
  O Início do aluno (regras do Início): `GET /me/home?courseId=`. É o
  contrato do `student-backend` para o endpoint (ADR 0001, decisão 4).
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
      const courseId = query.get('courseId') ?? ''
      if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)

      const world = getDemoWorld()
      if (!world.catalog.courses.some((course) => course.id === courseId)) {
        return refuse('CURSO_NAO_ENCONTRADO', 404)
      }
      // O Início é o de um dos cursos do aluno (regras de cursos e recorte, §5.2).
      const student = readDemoStudent()
      if (!student.courseIds.includes(courseId)) {
        return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
      }

      // Simulado vencido entra no prazo antes de contar (regras de Simulados,
      // §4.5). Flashcards e ranking contam no relógio real (§5.1 e §7.1).
      const realNow = new Date(realNowIso())
      settleExpiredMockExamDrafts(realNow)
      const now = demoNow()
      return jsonResponse(
        buildHomeSummary({
          catalog: world.catalog,
          mockExams: world.mockExams,
          activity: readDemoActivity(),
          crowdScores: buildCrowdWeeklyScores({
            catalog: world.catalog,
            courseId,
            weekKey: brasiliaWeekKey(realNow),
            now: realNow,
          }),
          courseId,
          now,
          flashcardsNow: realNow,
          rankingNow: realNow,
          preferences: readDemoStudent().preferences,
        }),
      )
    }),
  ])
}
