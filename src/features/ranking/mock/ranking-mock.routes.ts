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
  readRequiredCourseId,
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

/** Registra a rota de mock do Ranking. */
export function registerRankingMockRoutes(): void {
  registerMockRoutes([
    mockRoute('GET', '/ranking', ({ query }) => {
      const account = getActiveDemoAccount()
      if (!account) return refuse('NAO_AUTENTICADO', 401)
      // §2.1: o ranking é de um dos cursos do aluno; sem curso, 400
      // CURSO_OBRIGATORIO (§2.3, D57).
      const course = readRequiredCourseId(query)
      if (course instanceof Response) return course
      const { courseId } = course
      const world = getDemoWorld()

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
