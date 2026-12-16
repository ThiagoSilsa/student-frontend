import { z } from 'zod'

// Shared schemas
import {
  questionReportStatusSchema,
  questionReportTypeSchema,
} from '#/shared/schemas/community.schema'
import { questionAnswerSchema } from '#/shared/schemas/student-activity.schema'
import { difficultySchema, questionOriginSchema } from '#/shared/schemas/study-catalog.schema'
import { summaryRefSchema } from '#/shared/schemas/summary-content.schema'

/*
  Contrato das rotas de Questões (regras de Questões; ADR 0002, adendo de
  Questões). A questão da lista chega sem o gabarito: a correção vem na
  resposta do envio.
*/

/** Situação da questão pela última resposta do aluno (§3.3). */
export const questionStatusSchema = z.enum(['unanswered', 'answered', 'correct', 'wrong'])

/**
 * O escopo de Questões com curso (§2.4 e §3.16; D69): o recorte do curso
 * ("Meu curso", o padrão) ou o catálogo inteiro ("Todas as questões").
 */
export const questionScopeSchema = z.enum(['course', 'all'])

/** De onde a tela de resolução manda a resposta: Questões ou um caderno (F5). */
export const solveOriginSchema = z.enum(['questions', 'notebook'])

/** Um nível da trilha da questão: o id e o nome. */
const trailItemSchema = z.object({ id: z.uuid(), name: z.string().min(1) })

/**
 * Um assunto da questão além do principal, com o subassunto dele e a
 * disciplina (regras de Questões, §4.14; cursos e recorte, §4.4).
 */
export const otherTopicSchema = z.object({
  discipline: trailItemSchema,
  topic: trailItemSchema,
  subtopic: trailItemSchema.nullable(),
})

/** As respostas do aluno antes desta visita (§4.2). */
export const previousAnswersSchema = z.object({
  count: z.int().positive(),
  correctCount: z.int().nonnegative(),
  lastCorrect: z.boolean(),
  lastAnsweredAt: z.iso.datetime(),
})

/** A denúncia do aluno na questão, como a tela a mostra (§9.3 e §9.4). */
export const myQuestionReportSchema = z.object({
  id: z.uuid(),
  type: questionReportTypeSchema,
  text: z.string(),
  createdAt: z.iso.datetime(),
  status: questionReportStatusSchema,
  teamReply: z.string().nullable(),
  /** A equipe mudou a questão depois da denúncia (§9.3). */
  changedSince: z.boolean(),
})

/** Uma questão para resolver, sem o gabarito (ADR 0002, adendo de Questões). */
export const questionToSolveSchema = z.object({
  id: z.uuid(),
  code: z.int().positive(),
  discipline: trailItemSchema,
  topic: trailItemSchema,
  subtopic: trailItemSchema.nullable(),
  /** Os outros assuntos e subassuntos da questão; vazio na questão de um assunto só. */
  otherTopics: z.array(otherTopicSchema),
  origin: questionOriginSchema,
  board: z.string().nullable(),
  year: z.int().nullable(),
  organization: z.string().nullable(),
  position: z.string().nullable(),
  format: z.string().min(1),
  difficulty: difficultySchema,
  statement: z.string().min(1),
  alternatives: z.array(z.string().min(1)).min(4).max(5),
  version: z.int().positive(),
  previousAnswers: previousAnswersSchema.nullable(),
  myReport: myQuestionReportSchema.nullable(),
})

/** Uma página da lista de questões (§2 e §4.1). */
export const questionListSchema = z.object({
  data: z.array(questionToSolveSchema),
  count: z.int().nonnegative(),
  offset: z.int().nonnegative(),
  limit: z.int().positive(),
})

/** Uma opção de filtro com quantas questões do curso a têm (§3.1). */
const countedSchema = { count: z.int().nonnegative() }

/** As opções dos filtros no curso, ou no catálogo inteiro sem curso (`GET /questions/filters`, §3.1 e §2.3). */
export const questionFilterOptionsSchema = z.object({
  courseId: z.uuid().nullable(),
  /** O recorte que respondeu (§3.16): `course` ou `all`; sem curso, sempre `all`. */
  scope: questionScopeSchema,
  total: z.int().nonnegative(),
  disciplines: z.array(z.object({ id: z.uuid(), name: z.string().min(1), ...countedSchema })),
  topics: z.array(
    z.object({ id: z.uuid(), disciplineId: z.uuid(), name: z.string().min(1), ...countedSchema }),
  ),
  subtopics: z.array(
    z.object({ id: z.uuid(), topicId: z.uuid(), name: z.string().min(1), ...countedSchema }),
  ),
  origins: z.array(z.object({ id: questionOriginSchema, ...countedSchema })),
  boards: z.array(z.object({ id: z.string().min(1), ...countedSchema })),
  years: z.array(z.object({ id: z.string().regex(/^\d{4}$/), ...countedSchema })),
  difficulties: z.array(z.object({ id: difficultySchema, ...countedSchema })),
  formats: z.array(z.object({ id: z.string().min(1), ...countedSchema })),
  /**
   * As situações com a contagem de faceta (regras de Questões, §3.14; D48).
   * A resposta de antes da D48 não tinha: lista vazia, e a tela mostra a
   * situação sem número.
   */
  statuses: z.array(z.object({ id: questionStatusSchema, ...countedSchema })).default([]),
})

/**
 * O envio de uma resposta (§4.5). No caderno, leva o caderno (§4.8; ADR 0004,
 * decisão 3); fora dele, não leva.
 */
export const answerQuestionPayloadSchema = z
  .object({
    choiceIndex: z.int().nonnegative(),
    origin: solveOriginSchema,
    notebookId: z.uuid().optional(),
  })
  .refine((payload) => (payload.origin === 'notebook') === (payload.notebookId !== undefined), {
    message: 'NOTEBOOK_REQUIRED_FOR_NOTEBOOK_ORIGIN',
    path: ['notebookId'],
  })

/** A correção, que só chega depois da resposta (§5.1). */
export const questionCorrectionSchema = z.object({
  correctIndex: z.int().nonnegative(),
  comment: z.string().min(1),
  article: z.string(),
  excerpts: z.array(z.string()),
  /** Os resumos da questão, para "Revisar o assunto no resumo" (§5.4); vazio sem resumo. */
  summaries: z.array(summaryRefSchema),
})

/** A resposta gravada e a correção. */
export const answerQuestionResultSchema = z.object({
  answer: questionAnswerSchema,
  correction: questionCorrectionSchema,
})

/** O histórico do aluno na questão, da resposta mais recente à mais antiga (§8). */
export const questionHistorySchema = z.object({
  questionId: z.uuid(),
  answers: z.array(questionAnswerSchema),
})

/** Um comentário, como o aluno o vê (§6). */
export const questionCommentViewSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  authorName: z.string().min(1),
  text: z.string().min(1),
  createdAt: z.iso.datetime(),
  likes: z.int().nonnegative(),
  likedByMe: z.boolean(),
  reportedByMe: z.boolean(),
  mine: z.boolean(),
})

/** Os comentários visíveis da questão, dos mais recentes aos mais antigos (§6.1). */
export const questionCommentListSchema = z.object({
  data: z.array(questionCommentViewSchema),
  count: z.int().nonnegative(),
})

/** O tamanho do comentário (§6.2). */
export const COMMENT_MAX_LENGTH = 1000

/** O envio de um comentário: de 1 a 1.000 caracteres, sem os espaços das pontas (§6.2). */
export const createCommentPayloadSchema = z.object({
  text: z.string().trim().min(1).max(COMMENT_MAX_LENGTH),
})

/** A curtida depois de curtir ou descurtir (§6.3). */
export const commentLikeResultSchema = z.object({
  commentId: z.uuid(),
  liked: z.boolean(),
  likes: z.int().nonnegative(),
})

/** O tamanho da explicação da denúncia (§9.1). */
export const REPORT_TEXT_MAX_LENGTH = 1000

/** O envio de uma denúncia: o tipo e a explicação, obrigatória em "outro" (§9.1). */
export const reportQuestionPayloadSchema = z
  .object({
    type: questionReportTypeSchema,
    text: z.string().trim().max(REPORT_TEXT_MAX_LENGTH),
  })
  .refine((payload) => payload.type !== 'other' || payload.text.length > 0, {
    message: 'REPORT_TEXT_REQUIRED',
    path: ['text'],
  })
