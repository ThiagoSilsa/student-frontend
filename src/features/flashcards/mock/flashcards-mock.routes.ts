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

// Lib
import { randomUuid } from '#/shared/lib/uuid'

// Schemas
import {
  flashcardSessionModeSchema,
  reviewFlashcardPayloadSchema,
} from '../schemas/flashcards.schema'

// Local
import { buildDeck, buildSession, reviewResult } from './flashcards-mock.lib'

// Types
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'

/*
  As rotas de Flashcards (regras de Flashcards; ADR 0005, decisões 1 e 2). São
  o contrato do `student-backend` (ADR 0001, decisão 4): o baralho e a sessão
  são do curso ativo; a revisão é do card, global, e grava na hora.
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

/** As contas do baralho no instante real: as revisões da sessão são de agora. */
function deckInput(courseId: string) {
  return {
    catalog: getDemoWorld().catalog,
    courseId,
    reviews: readDemoActivity().flashcardReviews,
    now: new Date(realNowIso()),
    // §4.1: o limite é a preferência do aluno (ADR 0006, decisão 1).
    perDay: readDemoStudent().preferences.flashcardsPerDay,
  }
}

/** Registra as rotas de mock de Flashcards. */
export function registerFlashcardsMockRoutes(): void {
  registerMockRoutes([
    // §2 e §4: o baralho do curso e o lote do dia.
    mockRoute('GET', '/flashcards', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      return jsonResponse(buildDeck(deckInput(courseId)))
    }),

    // §5.1: a fila da sessão, do lote do dia ou de um assunto.
    mockRoute('GET', '/flashcards/session', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      const mode = flashcardSessionModeSchema.safeParse(query.get('mode'))
      const topicId = query.get('topicId')
      if (!mode.success) return refuse('VALIDATION_ERROR', 400)
      if (mode.data === 'topic' && !UUID.test(topicId ?? '')) {
        return refuse('VALIDATION_ERROR', 400)
      }
      return jsonResponse(
        buildSession({ ...deckInput(courseId), mode: mode.data, topicId: topicId ?? null }),
      )
    }),

    // §3.1 e §5.6: um dos quatro botões, gravado na hora.
    mockRoute('POST', '/flashcards/:id/reviews', ({ params, body }) => {
      const parsed = reviewFlashcardPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const { catalog } = getDemoWorld()
      const { courseIds } = readDemoStudent()
      // O card precisa estar no baralho de um curso do aluno (§2.1).
      const card = catalog.flashcards.find((item) => item.id === params.id)
      if (!card || !card.courseIds.some((courseId) => courseIds.includes(courseId))) {
        return refuse('FLASHCARD_NAO_ENCONTRADO', 404)
      }
      const { grade } = parsed.data
      // `knew` continua no registro: Errei é "não sabia" (ADR 0005, adendo de 2026-12-15).
      const review: FlashcardReview & { grade: FlashcardGrade } = {
        id: randomUuid(),
        flashcardId: card.id,
        knew: grade !== 'again',
        grade,
        // §3.9: a revisão nova segue os passos em minutos (D43).
        learningSteps: true,
        reviewedAt: realNowIso(),
      }
      const state = updateDemoStudent((current) => ({
        ...current,
        activity: {
          ...current.activity,
          flashcardReviews: [...current.activity.flashcardReviews, review],
        },
      }))
      const reviews = [
        ...getDemoWorld().history.flashcardReviews,
        ...state.activity.flashcardReviews,
      ]
      return jsonResponse(reviewResult(reviews, review), 201)
    }),
  ])
}
