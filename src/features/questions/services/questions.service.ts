// Controller
import baseController from '#/shared/controller/base.controller'

// Shared schemas
import { questionStatisticsSchema } from '#/shared/schemas/community.schema'
import {
  notebookDetailSchema,
  notebookListSchema,
  notebookViewSchema,
  questionNotebooksSchema,
} from '#/shared/schemas/notebook.schema'

// Schemas
import {
  answerQuestionResultSchema,
  commentLikeResultSchema,
  myQuestionReportSchema,
  questionCommentListSchema,
  questionCommentViewSchema,
  questionFilterOptionsSchema,
  questionHistorySchema,
  questionListSchema,
} from '../schemas/questions.schema'

// Mappers
import { toFilterOptionsQuery, toQuestionListQuery } from '../mappers/questions-query.mapper'

// Types
import type { QuestionStatistics } from '#/shared/types/community.types'
import type {
  CreateNotebookPayload,
  NotebookDetail,
  NotebookList,
  NotebookView,
  QuestionNotebooks,
} from '#/shared/types/notebook.types'
import type {
  AnswerQuestionPayload,
  AnswerQuestionResult,
  CommentLikeResult,
  MyQuestionReport,
  QuestionCommentList,
  QuestionCommentView,
  QuestionFilterOptions,
  QuestionFilterOptionsRequest,
  QuestionHistory,
  QuestionList,
  QuestionListRequest,
  ReportQuestionPayload,
} from '../types/questions.types'

/** O caminho de uma questão, com o id escapado. */
const questionPath = (questionId: string) => `/questions/${encodeURIComponent(questionId)}`

/** O caminho de um comentário, com o id escapado. */
const commentPath = (commentId: string) => `/comments/${encodeURIComponent(commentId)}`

/** O caminho de um caderno, com o id escapado. */
const notebookPath = (notebookId: string) => `/notebooks/${encodeURIComponent(notebookId)}`

/**
 * Questões: listar, filtrar, responder, a parte coletiva (regras de Questões)
 * e o que a resolução faz com os cadernos (§3.7, §4.8 e §4.9). Não conhece
 * React.
 */
class QuestionsService {
  /**
   * Um bloco de questões do curso, sem o gabarito (§2, §3 e §4.1).
   *
   * @param request - Curso, filtros, instante da situação e página.
   * @returns As questões do bloco e o total do recorte.
   */
  async list(request: QuestionListRequest): Promise<QuestionList> {
    return questionListSchema.parse(
      await baseController.makeRequest({
        endpoint: `/questions?${toQuestionListQuery(request)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * As opções dos filtros no curso, com a contagem de faceta de cada uma
   * (§3.1 e §3.14): os filtros em uso e o instante da situação vão como em
   * `GET /questions`.
   *
   * @param request - O curso, os filtros em uso e o instante da situação.
   * @returns As opções.
   */
  async getFilterOptions(request: QuestionFilterOptionsRequest): Promise<QuestionFilterOptions> {
    return questionFilterOptionsSchema.parse(
      await baseController.makeRequest({
        endpoint: `/questions/filters?${toFilterOptionsQuery(request)}`,
        method: 'GET',
      }),
    )
  }

  /**
   * Responde a questão (§4.5).
   *
   * @param questionId - A questão.
   * @param payload - A alternativa e a origem.
   * @returns A resposta gravada e a correção.
   */
  async answer(questionId: string, payload: AnswerQuestionPayload): Promise<AnswerQuestionResult> {
    return answerQuestionResultSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/answers`,
        method: 'POST',
        body: payload,
      }),
    )
  }

  /**
   * A estatística da questão, de todos os alunos (§7).
   *
   * @param questionId - A questão.
   * @returns O total e as respostas por alternativa.
   */
  async getStatistics(questionId: string): Promise<QuestionStatistics> {
    return questionStatisticsSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/stats`,
        method: 'GET',
      }),
    )
  }

  /**
   * O histórico do aluno na questão (§8).
   *
   * @param questionId - A questão.
   * @returns As respostas, da mais recente à mais antiga.
   */
  async getHistory(questionId: string): Promise<QuestionHistory> {
    return questionHistorySchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/history`,
        method: 'GET',
      }),
    )
  }

  /**
   * Os comentários visíveis da questão (§6.1).
   *
   * @param questionId - A questão.
   * @returns Os comentários, dos mais recentes aos mais antigos.
   */
  async listComments(questionId: string): Promise<QuestionCommentList> {
    return questionCommentListSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/comments`,
        method: 'GET',
      }),
    )
  }

  /**
   * Comenta a questão (§6.2).
   *
   * @param questionId - A questão.
   * @param text - O comentário.
   * @returns O comentário criado.
   */
  async createComment(questionId: string, text: string): Promise<QuestionCommentView> {
    return questionCommentViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/comments`,
        method: 'POST',
        body: { text },
      }),
    )
  }

  /**
   * Curte ou descurte um comentário (§6.3).
   *
   * @param commentId - O comentário.
   * @returns Se ficou curtido e o total de curtidas.
   */
  async toggleCommentLike(commentId: string): Promise<CommentLikeResult> {
    return commentLikeResultSchema.parse(
      await baseController.makeRequest({
        endpoint: `${commentPath(commentId)}/like`,
        method: 'POST',
      }),
    )
  }

  /**
   * Denuncia um comentário (§6.4).
   *
   * @param commentId - O comentário.
   * @returns O comentário, marcado como denunciado pelo aluno.
   */
  async reportComment(commentId: string): Promise<QuestionCommentView> {
    return questionCommentViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${commentPath(commentId)}/report`,
        method: 'POST',
      }),
    )
  }

  /**
   * Reporta um problema na questão (§9).
   *
   * @param questionId - A questão.
   * @param payload - O tipo e a explicação.
   * @returns A denúncia, como a tela a mostra.
   */
  async report(questionId: string, payload: ReportQuestionPayload): Promise<MyQuestionReport> {
    return myQuestionReportSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/reports`,
        method: 'POST',
        body: payload,
      }),
    )
  }

  /**
   * O caderno aberto na resolução, com as questões (§4.8).
   *
   * @param notebookId - O caderno.
   * @returns O caderno.
   */
  async getNotebook(notebookId: string): Promise<NotebookDetail> {
    return notebookDetailSchema.parse(
      await baseController.makeRequest({ endpoint: notebookPath(notebookId), method: 'GET' }),
    )
  }

  /**
   * Os cadernos do aluno, sem os de erros, para o "Salvar no caderno" (§4.9).
   *
   * @returns Os cadernos.
   */
  async listMyNotebooks(): Promise<NotebookList> {
    return notebookListSchema.parse(
      await baseController.makeRequest({ endpoint: '/notebooks?kind=custom', method: 'GET' }),
    )
  }

  /**
   * Os cadernos do aluno que já têm a questão (§4.9).
   *
   * @param questionId - A questão.
   * @returns Os ids dos cadernos.
   */
  async getQuestionNotebooks(questionId: string): Promise<QuestionNotebooks> {
    return questionNotebooksSchema.parse(
      await baseController.makeRequest({
        endpoint: `${questionPath(questionId)}/notebooks`,
        method: 'GET',
      }),
    )
  }

  /**
   * Cria um caderno com os filtros, ou já com a questão (§3.7 e §4.9).
   *
   * @param payload - O nome e as questões, ou o curso e os filtros.
   * @returns O caderno criado.
   */
  async createNotebook(payload: CreateNotebookPayload): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({ endpoint: '/notebooks', method: 'POST', body: payload }),
    )
  }

  /**
   * Acrescenta a questão no fim do caderno (§4.9).
   *
   * @param notebookId - O caderno.
   * @param questionId - A questão.
   * @returns O caderno.
   */
  async addToNotebook(notebookId: string, questionId: string): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${notebookPath(notebookId)}/questions`,
        method: 'POST',
        body: { questionId },
      }),
    )
  }

  /**
   * Tira a questão do caderno (§4.9).
   *
   * @param notebookId - O caderno.
   * @param questionId - A questão.
   * @returns O caderno.
   */
  async removeFromNotebook(notebookId: string, questionId: string): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${notebookPath(notebookId)}/questions/${encodeURIComponent(questionId)}`,
        method: 'DELETE',
      }),
    )
  }
}

const questionsService = new QuestionsService()
export default questionsService
