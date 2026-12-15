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
  readDemoActivity,
  readDemoStudent,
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
  assunto e a busca são do curso ativo; o revisado é global; o resumo por id
  (a janela do gabarito, §3.6) vale em qualquer curso do aluno.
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

/** Registra as rotas de mock do Aprendizado. */
export function registerLearnMockRoutes(): void {
  registerMockRoutes([
    // §2: as disciplinas e os assuntos do curso, com os revisados.
    mockRoute('GET', '/learn', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      return jsonResponse(
        buildLearnIndex(getDemoWorld().catalog, courseId, readDemoActivity().summaryReviews),
      )
    }),

    // §7: a busca nos resumos do curso.
    mockRoute('GET', '/learn/search', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      const text = (query.get('q') ?? '').trim()
      if (text.length < LEARN_SEARCH_MIN_LENGTH) return refuse('VALIDATION_ERROR', 400)
      return jsonResponse(searchSummaries(getDemoWorld().catalog, courseId, text))
    }),

    // §2.3, §3 e §6: o assunto, com os resumos e o mapa.
    mockRoute('GET', '/learn/topics/:id', ({ params, query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      const view = buildTopicView(
        getDemoWorld().catalog,
        courseId,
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
      const { courseIds } = readDemoStudent()
      const summary = getDemoWorld().catalog.summaries.find((item) => item.id === params.id)
      if (!summary || !summary.courseIds.some((courseId) => courseIds.includes(courseId))) {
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
