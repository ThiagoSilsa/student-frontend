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
import { saveChoicePayloadSchema, submitAttemptPayloadSchema } from '../schemas/mock-exams.schema'

// Local
import {
  applyChoices,
  finishDraft,
  questionsOf,
  splitExpiredDrafts,
  startDraft,
  toAttemptView,
  toDetail,
  toListItem,
} from './mock-exams-mock.lib'
import type { MockExamContext } from './mock-exams-mock.lib'

// Types
import type { MockExamDraft } from '#/shared/types/student-activity.types'

/*
  As rotas de Simulados (regras de Simulados; ADR 0004, decisões 5 e 6). São o
  contrato do `student-backend` (ADR 0001, decisão 4). O tempo corre no
  servidor: toda rota entrega antes, no prazo, as tentativas vencidas (§4.5).
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** O instante real: o prazo e as escritas. */
function now(): Date {
  return new Date(realNowIso())
}

/** Catálogo, curso e simulado, se o simulado for de um curso do aluno. */
function contextOf(mockExamId: string): MockExamContext | undefined {
  const { catalog, mockExams } = getDemoWorld()
  const exam = mockExams.find((item) => item.id === mockExamId)
  const course = catalog.courses.find((item) => item.id === exam?.courseId)
  if (!exam || !course || !readDemoStudent().courseIds.includes(course.id)) return undefined
  return { catalog, course, exam }
}

/** Grava a entrega de um rascunho: a tentativa, as respostas e o fim do rascunho. */
function finish(draft: MockExamDraft, finishedAt: string, timedOut: boolean): void {
  const context = contextOf(draft.mockExamId)
  const questions = context ? questionsOf(context.catalog, context.exam) : []
  const { attempt, answers } = finishDraft({ draft, questions, finishedAt, timedOut })
  updateDemoStudent((state) => ({
    ...state,
    mockExamDrafts: state.mockExamDrafts.filter((item) => item.id !== draft.id),
    activity: {
      ...state.activity,
      mockExamAttempts: [...state.activity.mockExamAttempts, attempt],
      questionAnswers: [...state.activity.questionAnswers, ...answers],
    },
  }))
}

/** Entrega no prazo as tentativas cujo tempo acabou (§4.5) e devolve as em andamento. */
function settleDrafts(): MockExamDraft[] {
  const { expired, active } = splitExpiredDrafts(readDemoStudent().mockExamDrafts, now())
  for (const draft of expired) finish(draft, draft.expiresAt, true)
  return active
}

/** A tentativa do caminho: em andamento ou entregue. */
function findTentative(id: string, drafts: readonly MockExamDraft[]) {
  const draft = drafts.find((item) => item.id === id)
  if (draft) return { kind: 'draft' as const, draft }
  const attempt = readDemoActivity().mockExamAttempts.find((item) => item.id === id)
  return attempt ? { kind: 'finished' as const, attempt } : undefined
}

/** Registra as rotas de mock de Simulados. */
export function registerMockExamsMockRoutes() {
  registerMockRoutes([
    // §2: os simulados do curso, com as tentativas.
    mockRoute('GET', '/mock-exams', ({ query }) => {
      const courseId = query.get('courseId') ?? ''
      if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)
      const { catalog, mockExams } = getDemoWorld()
      const course = catalog.courses.find((item) => item.id === courseId)
      if (!course) return refuse('CURSO_NAO_ENCONTRADO', 404)
      if (!readDemoStudent().courseIds.includes(courseId)) {
        return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
      }
      const drafts = settleDrafts()
      const attempts = readDemoActivity().mockExamAttempts
      return jsonResponse({
        data: mockExams
          .filter((exam) => exam.courseId === courseId)
          .map((exam) => toListItem({ catalog, course, exam }, attempts, drafts)),
      })
    }),

    // §3 e §8: as regras de antes de começar e as tentativas.
    mockRoute('GET', '/mock-exams/:id', ({ params }) => {
      const context = contextOf(params.id)
      if (!context) return refuse('SIMULADO_NAO_ENCONTRADO', 404)
      const drafts = settleDrafts()
      return jsonResponse(toDetail(context, readDemoActivity().mockExamAttempts, drafts))
    }),

    // §3.2: começar, ou continuar a tentativa em andamento.
    mockRoute('POST', '/mock-exams/:id/attempts', ({ params }) => {
      const context = contextOf(params.id)
      if (!context) return refuse('SIMULADO_NAO_ENCONTRADO', 404)
      const current = settleDrafts().find((draft) => draft.mockExamId === context.exam.id)
      if (current) return jsonResponse(toAttemptView(context, { kind: 'draft', draft: current }))
      const draft = startDraft({ exam: context.exam, id: randomUuid(), now: now() })
      updateDemoStudent((state) => ({ ...state, mockExamDrafts: [...state.mockExamDrafts, draft] }))
      return jsonResponse(toAttemptView(context, { kind: 'draft', draft }), 201)
    }),

    // §4 e §7: a prova, ou o resultado e a revisão.
    mockRoute('GET', '/mock-exam-attempts/:id', ({ params }) => {
      const tentative = findTentative(params.id, settleDrafts())
      if (!tentative) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      const mockExamId =
        tentative.kind === 'draft' ? tentative.draft.mockExamId : tentative.attempt.mockExamId
      const context = contextOf(mockExamId)
      if (!context) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      return jsonResponse(toAttemptView(context, tentative))
    }),

    // §4.2: a marcação é salva na hora.
    mockRoute('PUT', '/mock-exam-attempts/:id/answers/:questionId', ({ params, body }) => {
      const parsed = saveChoicePayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const tentative = findTentative(params.id, settleDrafts())
      if (!tentative) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      if (tentative.kind === 'finished') return refuse('TENTATIVA_ENTREGUE', 409)
      const { draft } = tentative
      const context = contextOf(draft.mockExamId)
      const question = context
        ? questionsOf(context.catalog, context.exam).find((item) => item.id === params.questionId)
        : undefined
      if (!question) return refuse('QUESTAO_FORA_DO_SIMULADO', 422)
      const { choiceIndex } = parsed.data
      if (choiceIndex !== null && choiceIndex >= question.alternatives.length) {
        return refuse('VALIDATION_ERROR', 400)
      }
      const choice = { questionId: question.id, choiceIndex }
      updateDemoStudent((state) => ({
        ...state,
        mockExamDrafts: state.mockExamDrafts.map((item) =>
          item.id === draft.id ? { ...item, choices: applyChoices(item.choices, [choice]) } : item,
        ),
      }))
      return jsonResponse(choice)
    }),

    // §4.6 e §5: entregar, com a marcação final. Vencido o prazo, a entrega já
    // foi a do fim do tempo, e a resposta é o resultado dela.
    mockRoute('POST', '/mock-exam-attempts/:id/submit', ({ params, body }) => {
      const parsed = submitAttemptPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const tentative = findTentative(params.id, settleDrafts())
      if (!tentative) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      if (tentative.kind === 'finished') {
        if (!tentative.attempt.timedOut) return refuse('TENTATIVA_ENTREGUE', 409)
        const context = contextOf(tentative.attempt.mockExamId)
        if (!context) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
        return jsonResponse(toAttemptView(context, tentative))
      }
      const { draft } = tentative
      const context = contextOf(draft.mockExamId)
      if (!context) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      const alternativesOf = new Map(
        questionsOf(context.catalog, context.exam).map((question) => [
          question.id,
          question.alternatives.length,
        ]),
      )
      const valid = parsed.data.choices.every(
        (choice) =>
          alternativesOf.has(choice.questionId) &&
          (choice.choiceIndex === null ||
            choice.choiceIndex < (alternativesOf.get(choice.questionId) ?? 0)),
      )
      if (!valid) return refuse('QUESTAO_FORA_DO_SIMULADO', 422)
      const final = { ...draft, choices: applyChoices(draft.choices, parsed.data.choices) }
      finish(final, realNowIso(), false)
      const attempt = readDemoActivity().mockExamAttempts.find((item) => item.id === draft.id)
      if (!attempt) return refuse('TENTATIVA_NAO_ENCONTRADA', 404)
      return jsonResponse(toAttemptView(context, { kind: 'finished', attempt }))
    }),
  ])
}
