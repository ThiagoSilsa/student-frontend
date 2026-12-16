// Mocks
import { jsonResponse, mockRoute, realNowIso, registerMockRoutes } from '#/shared/mocks'
import {
  buildCrowdQuestionLines,
  getDemoWorld,
  readDemoActivity,
  readOptionalCourseId,
  settleExpiredMockExamDrafts,
} from '#/shared/mocks/demo-world'

// Lib
import { brasiliaCivilDate } from '#/shared/lib/brasilia-week.lib'
import { resolveSubjectPeriod } from '../lib/subject-period.lib'

// Local
import { buildPerformance, buildPerformanceSubjects } from './performance-mock.lib'

/*
  O Desempenho (regras de Desempenho; ADR 0002, adendos do Desempenho e do
  percentil): `GET /me/performance`, global, sem curso, e
  `GET /me/performance/subjects`, a aba por disciplina e assunto num período,
  com a turma do curso. São o contrato do `student-backend` (ADR 0001,
  decisão 4).
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/** Registra as rotas de mock do Desempenho. */
export function registerPerformanceMockRoutes(): void {
  registerMockRoutes([
    // §4.18: o `courseId` opcional só dá os nomes das disciplinas do edital.
    mockRoute('GET', '/me/performance', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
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
          courseId: course.courseId,
        }),
      )
    }),

    // §4.6 a §4.10: a aba por disciplina e assunto, no período, com a turma
    // do curso; sem curso, sem turma e com os atalhos no catálogo inteiro (§4.15).
    mockRoute('GET', '/me/performance/subjects', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const { courseId } = course
      const now = new Date(realNowIso())
      const period = resolveSubjectPeriod(
        {
          period: query.get('period'),
          from: query.get('from')?.trim(),
          to: query.get('to')?.trim(),
        },
        brasiliaCivilDate(now),
      )
      if (!period) return refuse('VALIDATION_ERROR', 400)
      settleExpiredMockExamDrafts(now)
      const { catalog } = getDemoWorld()
      return jsonResponse(
        buildPerformanceSubjects({
          catalog,
          activity: readDemoActivity(),
          courseId,
          period,
          crowd:
            courseId === null
              ? []
              : buildCrowdQuestionLines({
                  catalog,
                  courseId,
                  from: period.from,
                  to: period.to,
                  now,
                }),
          now,
        }),
      )
    }),
  ])
}
