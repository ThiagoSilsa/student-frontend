import { z } from 'zod'

/*
  O que os outros alunos produzem e o aluno vê: estatística das questões,
  comentários e o placar semanal (PRODUTO, §7; regras de cursos e recorte,
  §7.3). Contrato do `student-backend` para a parte coletiva.
*/

/** Situação de um comentário (PRODUTO, §6, `QuestionComment`). */
export const commentStatusSchema = z.enum(['visible', 'hidden', 'reported'])

/** Comentário de um aluno numa questão. */
export const questionCommentSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  authorId: z.uuid(),
  authorName: z.string().min(1),
  text: z.string().min(1),
  createdAt: z.iso.datetime(),
  likes: z.int().nonnegative(),
  status: commentStatusSchema,
})

/** Estatística de uma questão, de todos os alunos (PRODUTO, §7). */
export const questionStatisticsSchema = z.object({
  questionId: z.uuid(),
  totalAnswers: z.int().nonnegative(),
  /** Respostas por alternativa, na ordem das alternativas. */
  choiceCounts: z.array(z.int().nonnegative()),
})

/** Placar de um aluno numa semana, num curso: base do ranking (premissa A3). */
export const weeklyScoreSchema = z.object({
  studentId: z.uuid(),
  name: z.string().min(1),
  correct: z.int().nonnegative(),
  answered: z.int().nonnegative(),
})

/**
 * Tipo do problema que o aluno reporta numa questão (regras de Questões,
 * §9.1).
 */
export const questionReportTypeSchema = z.enum([
  'wrong_answer',
  'multiple_or_no_correct',
  'statement_error',
  'outdated',
  'other',
])

/** Situação da denúncia na fila da equipe (regras de Questões, §9.4). */
export const questionReportStatusSchema = z.enum(['open', 'resolved'])

/**
 * Denúncia de problema numa questão (regras de Questões, §9). Guarda a versão
 * da questão no momento da denúncia, para o selo "alterada desde a sua
 * denúncia" (§9.3). É o que a fila de denúncias do backoffice (F8) recebe.
 */
export const questionReportSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  questionVersion: z.int().positive(),
  type: questionReportTypeSchema,
  text: z.string().max(1000),
  createdAt: z.iso.datetime(),
  status: questionReportStatusSchema,
  teamReply: z.string().min(1).nullable(),
  resolvedAt: z.iso.datetime().nullable(),
})

/** Denúncia de um comentário, que vai para a Moderação (regras de Questões, §6.4). */
export const commentReportSchema = z.object({
  commentId: z.uuid(),
  reportedAt: z.iso.datetime(),
})

/** Curtida do aluno num comentário (regras de Questões, §6.3). */
export const commentLikeSchema = z.object({
  commentId: z.uuid(),
  likedAt: z.iso.datetime(),
})

/**
 * O que o aluno escreve na parte coletiva: os comentários dele, as curtidas,
 * as denúncias de comentário e as de questão. É global, como a atividade.
 */
export const studentCommunitySchema = z.object({
  comments: z.array(questionCommentSchema),
  commentLikes: z.array(commentLikeSchema),
  commentReports: z.array(commentReportSchema),
  questionReports: z.array(questionReportSchema),
})
