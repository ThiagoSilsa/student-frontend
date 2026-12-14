import { z } from 'zod'

/*
  Atividade do aluno: o que ele respondeu, os simulados que entregou, os
  quizzes e os resumos revisados. É global e nunca guarda o curso como dono
  (ADR 0002, decisão 1; regras de cursos e recorte, §3.1). O simulado leva o
  curso porque o simulado em si é de um curso.

  O histórico fabricado da demonstração e o que a sessão grava usam os mesmos
  formatos, e são o contrato do `student-backend` para a atividade.
*/

/** De onde veio a resposta a uma questão. */
export const answerOriginSchema = z.enum(['questions', 'notebook', 'mock_exam'])

/** Uma resposta a uma questão. */
export const questionAnswerSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  choiceIndex: z.int().nonnegative(),
  correct: z.boolean(),
  answeredAt: z.iso.datetime(),
  origin: answerOriginSchema,
})

/** Um simulado entregue. Questão em branco fica com `choiceIndex` nulo. */
export const mockExamAttemptSchema = z.object({
  id: z.uuid(),
  mockExamId: z.uuid(),
  courseId: z.uuid(),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime(),
  answers: z.array(
    z.object({ questionId: z.uuid(), choiceIndex: z.int().nonnegative().nullable() }),
  ),
  correctCount: z.int().nonnegative(),
})

/** Uma resposta a um item de quiz: a lista (classificar) ou a opção (escolha). */
export const quizAnswerSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  itemId: z.uuid(),
  answer: z.string().min(1),
  correct: z.boolean(),
  answeredAt: z.iso.datetime(),
})

/** Um resumo marcado como revisado. */
export const summaryReviewSchema = z.object({
  summaryId: z.uuid(),
  reviewedAt: z.iso.datetime(),
})

/** Toda a atividade de um aluno. */
export const studentActivitySchema = z.object({
  questionAnswers: z.array(questionAnswerSchema),
  mockExamAttempts: z.array(mockExamAttemptSchema),
  quizAnswers: z.array(quizAnswerSchema),
  summaryReviews: z.array(summaryReviewSchema),
})
