// Mocks
import { jsonResponse, mockRoute, realNowIso, registerMockRoutes } from '#/shared/mocks'
import {
  buildCrowdTopicLines,
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** O curso pedido, se for um curso do aluno; senão, a recusa. */
function checkCourse(courseId: string): Response | null {
  if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)
  if (!getDemoWorld().catalog.courses.some((course) => course.id === courseId)) {
    return refuse('CURSO_NAO_ENCONTRADO', 404)
  }
  if (!readDemoStudent().courseIds.includes(courseId)) {
    return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
  }
  return null
}

/** Registra as rotas de mock do Desempenho. */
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

    // §4.6 a §4.10: a aba por disciplina e assunto, no período, com a turma do curso.
    mockRoute('GET', '/me/performance/subjects', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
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
          crowd: buildCrowdTopicLines({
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
