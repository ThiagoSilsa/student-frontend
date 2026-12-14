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
import { quizAnswerPayloadSchema } from '../schemas/quiz.schema'

// Local
import {
  buildQuizCorrection,
  buildQuizDetail,
  buildQuizList,
  findQuizItem,
  isPossibleAnswer,
} from './quiz-mock.lib'

// Types
import type { QuizAnswer } from '#/shared/types/student-activity.types'

/*
  As rotas do Quiz (regras de Quiz; ADR 0005, decisão 4). São o contrato do
  `student-backend` (ADR 0001, decisão 4): a lista e o quiz são do curso
  ativo, o item chega sem a resposta e a correção vem no envio, que grava a
  resposta no histórico global (§6.1).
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

/** Registra as rotas de mock do Quiz. */
export function registerQuizMockRoutes(): void {
  registerMockRoutes([
    // §2: os quizzes do curso, por disciplina.
    mockRoute('GET', '/quizzes', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      return jsonResponse(
        buildQuizList(getDemoWorld().catalog, courseId, readDemoActivity().quizAnswers),
      )
    }),

    // §4: o quiz, sem as respostas. Fora do curso ativo, não aparece (§2.3).
    mockRoute('GET', '/quizzes/:id', ({ params, query }) => {
      const courseId = query.get('courseId') ?? ''
      const refusal = checkCourse(courseId)
      if (refusal) return refusal
      const { catalog } = getDemoWorld()
      const quiz = catalog.quizzes.find((item) => item.id === params.id)
      if (!quiz) return refuse('QUIZ_NAO_ENCONTRADO', 404)
      if (!quiz.courseIds.includes(courseId)) return refuse('QUIZ_FORA_DO_CURSO', 404)
      return jsonResponse(buildQuizDetail(catalog, quiz, readDemoActivity().quizAnswers))
    }),

    // §5.2: responder um item grava no histórico e devolve a correção.
    mockRoute('POST', '/quizzes/:id/answers', ({ params, body }) => {
      const parsed = quizAnswerPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const quiz = getDemoWorld().catalog.quizzes.find((item) => item.id === params.id)
      // O quiz precisa estar num curso do aluno; o histórico é global (§6.1).
      const courseIds = readDemoStudent().courseIds
      if (!quiz || !quiz.courseIds.some((courseId) => courseIds.includes(courseId))) {
        return refuse('QUIZ_NAO_ENCONTRADO', 404)
      }
      const item = findQuizItem(quiz, parsed.data.itemId)
      if (!item) return refuse('ITEM_FORA_DO_QUIZ', 422)
      const given = parsed.data.answer
      if (!isPossibleAnswer(quiz, item, given)) return refuse('VALIDATION_ERROR', 400)

      const answer: QuizAnswer = {
        id: randomUuid(),
        quizId: quiz.id,
        itemId: item.id,
        answer: given,
        correct: given === item.answer,
        answeredAt: realNowIso(),
      }
      updateDemoStudent((state) => ({
        ...state,
        activity: { ...state.activity, quizAnswers: [...state.activity.quizAnswers, answer] },
      }))
      return jsonResponse(
        buildQuizCorrection({ quiz, item, given, answers: readDemoActivity().quizAnswers }),
        201,
      )
    }),
  ])
}
