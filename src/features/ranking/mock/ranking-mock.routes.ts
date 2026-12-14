// Mocks
import {
  getActiveDemoAccount,
  jsonResponse,
  mockRoute,
  realNowIso,
  registerMockRoutes,
} from '#/shared/mocks'
import {
  buildCrowdWeeklyScores,
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
  settleExpiredMockExamDrafts,
} from '#/shared/mocks/demo-world'

// Lib
import { resolveRankingWeek } from '#/shared/lib/weekly-ranking.lib'

// Local
import { buildRanking } from './ranking-mock.lib'

/*
  O ranking semanal (regras de Ranking; ADR 0004, adendo do ranking):
  `GET /ranking?courseId=&week=`. É do curso, e o contrato do
  `student-backend` (ADR 0001, decisão 4).
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Registra a rota de mock do Ranking. */
export function registerRankingMockRoutes(): void {
  registerMockRoutes([
    mockRoute('GET', '/ranking', ({ query }) => {
      const account = getActiveDemoAccount()
      if (!account) return refuse('NAO_AUTENTICADO', 401)
      const courseId = query.get('courseId') ?? ''
      if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)
      const world = getDemoWorld()
      if (!world.catalog.courses.some((course) => course.id === courseId)) {
        return refuse('CURSO_NAO_ENCONTRADO', 404)
      }
      // §2.1: o ranking é de um dos cursos do aluno.
      const state = readDemoStudent()
      if (!state.courseIds.includes(courseId)) {
        return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
      }

      // §2.2 e §4.2: o relógio real, com os simulados vencidos entregues no prazo.
      const now = new Date(realNowIso())
      settleExpiredMockExamDrafts(now)
      // §4.3: semana fora da lista abre a em andamento.
      const weekStart = resolveRankingWeek(query.get('week'), now)
      return jsonResponse(
        buildRanking({
          catalog: world.catalog,
          courseId,
          weekStart,
          crowd: buildCrowdWeeklyScores({
            catalog: world.catalog,
            courseId,
            weekKey: weekStart,
            now,
          }),
          student: {
            id: account.id,
            name: readDemoStudent().profile.name ?? account.name,
            answers: readDemoActivity().questionAnswers,
          },
          now,
        }),
      )
    }),
  ])
}
