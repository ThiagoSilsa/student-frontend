// Mocks
import { jsonResponse, mockRoute, realNowIso, registerMockRoutes } from '#/shared/mocks'
import {
  getDemoWorld,
  readDemoActivity,
  settleExpiredMockExamDrafts,
} from '#/shared/mocks/demo-world'

// Local
import { buildPerformance } from './performance-mock.lib'

/*
  O Desempenho (regras de Desempenho; ADR 0002, adendo do Desempenho):
  `GET /me/performance`, global, sem curso. É o contrato do `student-backend`
  (ADR 0001, decisão 4).
*/

/** Registra a rota de mock do Desempenho. */
export function registerPerformanceMockRoutes(): void {
  registerMockRoutes([
    mockRoute('GET', '/me/performance', () => {
      // §2.3 e §2.4: o relógio real, com os simulados vencidos já entregues no prazo.
      const now = new Date(realNowIso())
      settleExpiredMockExamDrafts(now)
      const world = getDemoWorld()
      return jsonResponse(
        buildPerformance({
          catalog: world.catalog,
          mockExams: world.mockExams,
          activity: readDemoActivity(),
          now,
        }),
      )
    }),
  ])
}
