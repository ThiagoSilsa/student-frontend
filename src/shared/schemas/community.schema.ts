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
