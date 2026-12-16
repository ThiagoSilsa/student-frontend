// Mocks
import {
  getActiveDemoAccount,
  jsonResponse,
  mockRoute,
  paginateRows,
  readMockBody,
  realNowIso,
  registerMockRoutes,
  resolveMockBody,
} from '#/shared/mocks'
import {
  demoUuid,
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
  readOptionalCourseId,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'

// Lib
import { randomUuid } from '#/shared/lib/uuid'
import { questionSummaryRefs } from '#/shared/lib/question-summaries.lib'

// Schemas
import {
  answerQuestionPayloadSchema,
  createCommentPayloadSchema,
  questionScopeSchema,
  reportQuestionPayloadSchema,
} from '../schemas/questions.schema'

// Local
import {
  buildFilterOptions,
  buildHistory,
  buildStatistics,
  filterQuestions,
  groupAnswersByQuestion,
  listQuestionComments,
  myReportFor,
  readQuestionFilters,
  toCommentView,
  toQuestionToSolve,
} from './questions-mock.lib'
import type { CommentViewer } from './questions-mock.lib'

// Types
import type { QuestionComment, QuestionReport } from '#/shared/types/community.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Question } from '#/shared/types/study-catalog.types'
import type { QuestionScope } from '../types/questions.types'

/*
  As rotas de Questões (regras de Questões; ADR 0002, adendo de Questões). São
  o contrato do `student-backend` (ADR 0001, decisão 4). O que a sessão
  escreve (respostas, comentários, curtidas e denúncias) vai para o store do
  aluno demo.
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** A questão do caminho, ou `undefined`. */
function findQuestion(questionId: string): Question | undefined {
  return getDemoWorld().catalog.questions.find((question) => question.id === questionId)
}

/** Todas as denúncias do aluno: as de antes da sessão e as da sessão. */
function allMyReports(): QuestionReport[] {
  return [...getDemoWorld().questionReports, ...readDemoStudent().community.questionReports]
}

/** As respostas do aluno a uma questão. */
function answersTo(questionId: string): QuestionAnswer[] {
  return readDemoActivity().questionAnswers.filter((answer) => answer.questionId === questionId)
}

/** O aluno como autor de comentário: o id estável e o nome da conta. */
function commentAuthor(): { id: string; name: string } | null {
  const account = getActiveDemoAccount()
  return account ? { id: demoUuid(`autor:${account.id}`), name: account.name } : null
}

/** O aluno, para a vista dos comentários. */
function viewer(authorId: string): CommentViewer {
  return { authorId, community: readDemoStudent().community }
}

/** Um comentário da turma ou do aluno. */
function findComment(commentId: string): QuestionComment | undefined {
  return [...getDemoWorld().comments, ...readDemoStudent().community.comments].find(
    (comment) => comment.id === commentId,
  )
}

/**
 * As questões de um caderno, na ordem dele (§4.8; ADR 0004, decisão 3),
 * pedidas a Cadernos pelo mecanismo, sem importar a feature. `null` quando o
 * caderno não existe.
 */
function notebookQuestionIds(notebookId: string): string[] | null {
  if (!UUID.test(notebookId)) return null
  try {
    return resolveMockBody<{ questionIds: string[] }>({
      endpoint: `/notebooks/${encodeURIComponent(notebookId)}`,
    }).questionIds
  } catch {
    return null
  }
}

/**
 * O escopo da consulta (§3.16): `course` sem o parâmetro; `null` com um valor
 * que não vale, que recusa a consulta.
 */
function readScope(query: URLSearchParams): QuestionScope | null {
  const parsed = questionScopeSchema.safeParse(query.get('scope') ?? 'course')
  return parsed.success ? parsed.data : null
}

/** O instante da situação (§3.3): o que a tela mandou, ou agora. */
function readStatusAt(query: URLSearchParams): string {
  const raw = query.get('statusAt')
  return raw && !Number.isNaN(Date.parse(raw)) ? new Date(raw).toISOString() : realNowIso()
}

/** Registra as rotas de Questões no router de mocks. */
export function registerQuestionsMockRoutes(): void {
  registerMockRoutes([
    // §2, §3 e §4.1: as questões do curso, sem o gabarito, na ordem do código,
    // com os filtros em listas (§3.9 e §3.11; um valor inválido recusa);
    // §4.8: ou as do caderno, na ordem dele; §4.15: com `questionId`, só
    // aquela questão do caderno. Devolve o corpo, que Cadernos também pede
    // pelo mecanismo para criar o caderno por filtro. §2.3: sem curso, o
    // catálogo inteiro (D57); no caderno, o curso só dá os nomes da trilha
    // (§4.17, D66). §3.16 (D69): com `scope=all`, o catálogo inteiro, com a
    // trilha na vista do curso (§4.18).
    mockRoute('GET', '/questions', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const scope = readScope(query)
      if (!scope) return refuse('VALIDATION_ERROR', 400)
      const { catalog } = getDemoWorld()
      const answers = groupAnswersByQuestion(
        readDemoActivity().questionAnswers,
        readStatusAt(query),
      )

      let found: Question[]
      const notebookId = query.get('notebookId')
      if (notebookId !== null) {
        const ids = notebookQuestionIds(notebookId)
        if (!ids) return refuse('CADERNO_NAO_ENCONTRADO', 404)
        const only = query.get('questionId')
        if (only !== null && !ids.includes(only)) return refuse('QUESTAO_FORA_DO_CADERNO', 422)
        const byId = new Map(catalog.questions.map((question) => [question.id, question]))
        found = (only !== null ? [only] : ids)
          .map((id) => byId.get(id))
          .filter((question): question is Question => question !== undefined)
      } else {
        const filters = readQuestionFilters(query)
        if (!filters) return refuse('VALIDATION_ERROR', 400)
        found = filterQuestions({ catalog, courseId: course.courseId, scope, filters, answers })
      }

      const page = paginateRows(found, query)
      const reports = allMyReports()
      return {
        data: page.data.map((question) =>
          toQuestionToSolve({
            catalog,
            courseId: course.courseId,
            question,
            answers: answers.get(question.id),
            reports,
          }),
        ),
        count: page.count,
        offset: page.offset,
        limit: page.limit,
      }
    }),

    // §3.1 e §3.14: as opções dos filtros no curso, com a contagem de
    // faceta de cada uma; os filtros em uso vêm como em `GET /questions`
    // (§3.11; um valor inválido recusa), e a situação vale no `statusAt`
    // (§3.3). A lista de opções é sempre a do curso, ou a do catálogo inteiro
    // sem curso (§2.3) e em "Todas as questões" (`scope=all`, §3.16).
    mockRoute('GET', '/questions/filters', ({ query }) => {
      const course = readOptionalCourseId(query)
      if (course instanceof Response) return course
      const scope = readScope(query)
      const filters = readQuestionFilters(query)
      if (!filters || !scope) return refuse('VALIDATION_ERROR', 400)
      return jsonResponse(
        buildFilterOptions({
          catalog: getDemoWorld().catalog,
          courseId: course.courseId,
          scope,
          filters,
          answers: groupAnswersByQuestion(readDemoActivity().questionAnswers, readStatusAt(query)),
        }),
      )
    }),

    // §4.5: responder grava no histórico global e devolve a correção.
    mockRoute('POST', '/questions/:id/answers', ({ params, body }) => {
      const parsed = answerQuestionPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      const { choiceIndex, origin, notebookId = null } = parsed.data
      if (choiceIndex >= question.alternatives.length) {
        return refuse('ALTERNATIVA_INEXISTENTE', 422)
      }
      if (notebookId !== null) {
        const ids = notebookQuestionIds(notebookId)
        if (!ids) return refuse('CADERNO_NAO_ENCONTRADO', 404)
        if (!ids.includes(question.id)) return refuse('QUESTAO_FORA_DO_CADERNO', 422)
      }

      const answer: QuestionAnswer = {
        id: randomUuid(),
        questionId: question.id,
        choiceIndex,
        correct: choiceIndex === question.correctIndex,
        answeredAt: realNowIso(),
        origin,
        notebookId,
      }
      updateDemoStudent((state) => ({
        ...state,
        activity: {
          ...state.activity,
          questionAnswers: [...state.activity.questionAnswers, answer],
        },
      }))
      return jsonResponse(
        {
          answer,
          correction: {
            correctIndex: question.correctIndex,
            comment: question.comment,
            article: question.article,
            excerpts: question.excerpts,
            // §5.4: os resumos da questão nos cursos do aluno; sem curso, nenhum (§5.5, D65).
            summaries: questionSummaryRefs(
              question,
              getDemoWorld().catalog,
              readDemoStudent().courseIds,
            ),
          },
        },
        201,
      )
    }),

    // §7: a estatística de todos, com as respostas do aluno.
    mockRoute('GET', '/questions/:id/stats', ({ params }) => {
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      return jsonResponse(buildStatistics(question, answersTo(question.id)))
    }),

    // §8: o histórico do aluno, da resposta mais recente à mais antiga.
    mockRoute('GET', '/questions/:id/history', ({ params }) => {
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      return jsonResponse({
        questionId: question.id,
        answers: buildHistory(answersTo(question.id)),
      })
    }),

    // §6.1: os comentários visíveis.
    mockRoute('GET', '/questions/:id/comments', ({ params }) => {
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      const author = commentAuthor()
      if (!author) return refuse('NAO_AUTENTICADO', 401)
      const data = listQuestionComments(question.id, getDemoWorld().comments, viewer(author.id))
      return jsonResponse({ data, count: data.length })
    }),

    // §6.2: comentar.
    mockRoute('POST', '/questions/:id/comments', ({ params, body }) => {
      const parsed = createCommentPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      const author = commentAuthor()
      if (!author) return refuse('NAO_AUTENTICADO', 401)

      const comment: QuestionComment = {
        id: randomUuid(),
        questionId: question.id,
        authorId: author.id,
        authorName: author.name,
        text: parsed.data.text,
        createdAt: realNowIso(),
        likes: 0,
        status: 'visible',
      }
      updateDemoStudent((state) => ({
        ...state,
        community: { ...state.community, comments: [...state.community.comments, comment] },
      }))
      return jsonResponse(toCommentView(comment, viewer(author.id)), 201)
    }),

    // §6.3: curtir e descurtir o comentário de outro aluno.
    mockRoute('POST', '/comments/:id/like', ({ params }) => {
      const comment = findComment(params.id)
      if (!comment || comment.status === 'hidden') return refuse('COMENTARIO_NAO_ENCONTRADO', 404)
      const author = commentAuthor()
      if (!author) return refuse('NAO_AUTENTICADO', 401)
      if (comment.authorId === author.id) return refuse('COMENTARIO_PROPRIO', 422)

      const next = updateDemoStudent((state) => {
        const liked = state.community.commentLikes.some((like) => like.commentId === comment.id)
        return {
          ...state,
          community: {
            ...state.community,
            commentLikes: liked
              ? state.community.commentLikes.filter((like) => like.commentId !== comment.id)
              : [...state.community.commentLikes, { commentId: comment.id, likedAt: realNowIso() }],
          },
        }
      })
      const view = toCommentView(comment, { authorId: author.id, community: next.community })
      return jsonResponse({ commentId: comment.id, liked: view.likedByMe, likes: view.likes })
    }),

    // §6.4: denunciar o comentário de outro aluno, uma vez.
    mockRoute('POST', '/comments/:id/report', ({ params }) => {
      const comment = findComment(params.id)
      if (!comment || comment.status === 'hidden') return refuse('COMENTARIO_NAO_ENCONTRADO', 404)
      const author = commentAuthor()
      if (!author) return refuse('NAO_AUTENTICADO', 401)
      if (comment.authorId === author.id) return refuse('COMENTARIO_PROPRIO', 422)
      if (readDemoStudent().community.commentReports.some((r) => r.commentId === comment.id)) {
        return refuse('COMENTARIO_JA_DENUNCIADO', 409)
      }

      const next = updateDemoStudent((state) => ({
        ...state,
        community: {
          ...state.community,
          commentReports: [
            ...state.community.commentReports,
            { commentId: comment.id, reportedAt: realNowIso() },
          ],
        },
      }))
      return jsonResponse(
        toCommentView(comment, { authorId: author.id, community: next.community }),
      )
    }),

    // §9: reportar um problema, com uma denúncia aberta por vez.
    mockRoute('POST', '/questions/:id/reports', ({ params, body }) => {
      const parsed = reportQuestionPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const question = findQuestion(params.id)
      if (!question) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      if (myReportFor(question, allMyReports())?.status === 'open') {
        return refuse('DENUNCIA_JA_ABERTA', 409)
      }

      const report: QuestionReport = {
        id: randomUuid(),
        questionId: question.id,
        questionVersion: question.version,
        type: parsed.data.type,
        text: parsed.data.text,
        createdAt: realNowIso(),
        status: 'open',
        teamReply: null,
        resolvedAt: null,
      }
      updateDemoStudent((state) => ({
        ...state,
        community: {
          ...state.community,
          questionReports: [...state.community.questionReports, report],
        },
      }))
      return jsonResponse(myReportFor(question, [report]), 201)
    }),
  ])
}
