import type { z } from 'zod'

import type {
  answerQuestionPayloadSchema,
  answerQuestionResultSchema,
  commentLikeResultSchema,
  myQuestionReportSchema,
  previousAnswersSchema,
  questionCommentListSchema,
  questionCommentViewSchema,
  questionCorrectionSchema,
  questionFilterOptionsSchema,
  questionHistorySchema,
  questionListSchema,
  questionScopeSchema,
  questionStatusSchema,
  questionToSolveSchema,
  reportQuestionPayloadSchema,
  solveOriginSchema,
} from '../schemas/questions.schema'
import type { questionsSearchSchema } from '../schemas/questions-search.schema'

/* Tipos de Questões, derivados dos schemas do contrato. */

export type QuestionStatus = z.infer<typeof questionStatusSchema>
/** "Meu curso" ou "Todas as questões" (regras de Questões, §2.4 e §3.16). */
export type QuestionScope = z.infer<typeof questionScopeSchema>
export type SolveOrigin = z.infer<typeof solveOriginSchema>
export type PreviousAnswers = z.infer<typeof previousAnswersSchema>
export type MyQuestionReport = z.infer<typeof myQuestionReportSchema>
export type QuestionToSolve = z.infer<typeof questionToSolveSchema>
export type QuestionList = z.infer<typeof questionListSchema>
export type QuestionFilterOptions = z.infer<typeof questionFilterOptionsSchema>
export type AnswerQuestionPayload = z.infer<typeof answerQuestionPayloadSchema>
export type QuestionCorrection = z.infer<typeof questionCorrectionSchema>
export type AnswerQuestionResult = z.infer<typeof answerQuestionResultSchema>
export type QuestionHistory = z.infer<typeof questionHistorySchema>
export type QuestionCommentView = z.infer<typeof questionCommentViewSchema>
export type QuestionCommentList = z.infer<typeof questionCommentListSchema>
export type CommentLikeResult = z.infer<typeof commentLikeResultSchema>
export type ReportQuestionPayload = z.input<typeof reportQuestionPayloadSchema>

/** O endereço de Questões, já lido (regras de Questões, §3.4). */
export type QuestionsSearch = z.output<typeof questionsSearchSchema>

/** Os filtros de Questões, sem a página, o tamanho, a posição (§3.8) e o escopo (§3.16). */
export type QuestionFilters = Omit<QuestionsSearch, 'position' | 'page' | 'pageSize' | 'scope'>

/** A página no endereço, como chegou (§3.8). */
export type QuestionPagingSearch = { page?: number; pageSize?: number; position?: number }

/** A página a gravar no endereço: a posição sai (§3.8). */
export type QuestionPaging = { page: number; pageSize: number }

/** O nome de cada filtro, na ordem do painel (§3.1). */
export type QuestionFilterKey = keyof QuestionFilters

/**
 * De onde vêm as questões: o curso com os filtros (§2 e §3) ou um caderno, na
 * ordem dele (§4.8; ADR 0004, decisão 3).
 */
export type QuestionListScope =
  | {
      kind: 'course'
      /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
      courseId: string | null
      /**
       * Com curso, "Meu curso" ou "Todas as questões" (§2.4); `all` é o
       * catálogo inteiro, com a trilha na vista do curso (§4.18). Sem curso, `all`.
       */
      questionScope: QuestionScope
      filters: QuestionFilters
    }
  | {
      kind: 'notebook'
      notebookId: string
      /**
       * O curso ativo, só para a disciplina do edital na trilha (§4.17); `null`,
       * a do sistema. O caderno continua global (regras de Cadernos, §2.3).
       */
      courseId: string | null
      /** Só esta questão do caderno (regras de Questões, §4.15); `null` é o caderno inteiro. */
      questionId: string | null
    }

/** O pedido das opções dos filtros (regras de Questões, §3.14). */
export type QuestionFilterOptionsRequest = {
  /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
  courseId: string | null
  /** Com curso, "Meu curso" ou "Todas as questões" (§3.16); sem curso, `all`. */
  scope: QuestionScope
  /** Os filtros em uso: cada opção conta com os outros. */
  filters: QuestionFilters
  /** O instante em que os filtros foram aplicados, para a situação (§3.3). */
  statusAt: string
}

/** O que a consulta da lista leva (ADR 0002, adendo de Questões). */
export type QuestionListRequest = {
  scope: QuestionListScope
  /** O instante em que os filtros foram aplicados (§3.3). */
  statusAt: string
  offset: number
  limit: number
}
