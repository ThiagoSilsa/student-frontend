// Mocks
import {
  jsonResponse,
  mockRoute,
  readMockBody,
  realNowIso,
  registerMockRoutes,
} from '#/shared/mocks'
import {
  getDemoWorld,
  isInStudentCourses,
  readDemoActivity,
  readDemoStudent,
  readOptionalCourseId,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'

// Schemas
import { summaryReviewPayloadSchema } from '../schemas/learn.schema'

// Local
import {
  LEARN_SEARCH_MIN_LENGTH,
  buildLearnIndex,
  buildSummaryView,
  buildTopicView,
  searchSummaries,
} from './learn-mock.lib'

/*
  As rotas do Aprendizado (regras de Aprendizado; ADR 0005, decisões 3 e 5).
  São o contrato do `student-backend` (ADR 0001, decisão 4): o índice, o
  assunto e a busca são do curso ativo, ou de todo o catálogo sem curso
  (§2.6, D57); o revisado é global; o resumo por id (a janela do gabarito,
  §3.6) vale em qualquer curso do aluno, ou em qualquer curso sem curso.
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/** Registra as rotas de mock do Aprendizado. */
export function registerLearnMockRoutes(): void {
  registerMockRoutes([
    // §2: as disciplinas e os assuntos do curso, com os revisados.
    mockRoute('GET', '/learn', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const { courseId } = course
      return jsonResponse(
        buildLearnIndex(getDemoWorld().catalog, courseId, readDemoActivity().summaryReviews),
      )
    }),

    // §7: a busca nos resumos do curso.
    mockRoute('GET', '/learn/search', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const { courseId } = course
      const text = (query.get('q') ?? '').trim()
      if (text.length < LEARN_SEARCH_MIN_LENGTH) return refuse('VALIDATION_ERROR', 400)
      return jsonResponse(searchSummaries(getDemoWorld().catalog, courseId, text))
    }),

    // §2.3, §3 e §6: o assunto, com os resumos e o mapa.
    mockRoute('GET', '/learn/topics/:id', ({ params, query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const view = buildTopicView(
        getDemoWorld().catalog,
        course.courseId,
        params.id,
        readDemoActivity().summaryReviews,
      )
      return view ? jsonResponse(view) : refuse('ASSUNTO_FORA_DO_CURSO', 404)
    }),

    // §3.6: o resumo para ler na janela do gabarito, de um dos cursos do aluno, sem curso.
    mockRoute('GET', '/learn/summaries/:id', ({ params }) => {
      const view = buildSummaryView(getDemoWorld().catalog, params.id, readDemoStudent().courseIds)
      return view ? jsonResponse(view) : refuse('RESUMO_NAO_ENCONTRADO', 404)
    }),

    // §5: marcar ou desmarcar como revisado; vale o último registro.
    mockRoute('PUT', '/learn/summaries/:id/review', ({ params, body }) => {
      const parsed = summaryReviewPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const summary = getDemoWorld().catalog.summaries.find((item) => item.id === params.id)
      // Um resumo de um curso do aluno; sem curso, de qualquer curso (§2.6).
      if (!summary || !isInStudentCourses(summary, readDemoStudent().courseIds)) {
        return refuse('RESUMO_NAO_ENCONTRADO', 404)
      }
      const record = {
        summaryId: summary.id,
        reviewedAt: realNowIso(),
        reviewed: parsed.data.reviewed,
      }
      updateDemoStudent((state) => ({
        ...state,
        activity: { ...state.activity, summaryReviews: [...state.activity.summaryReviews, record] },
      }))
      return jsonResponse(record)
    }),
  ])
}
