import { z } from 'zod'

// Schemas
import { answerOriginSchema } from '#/shared/schemas/student-activity.schema'

/*
  O Desempenho (regras de Desempenho; ADR 0002, adendo do Desempenho): o
  contrato de `GET /me/performance`. É global: não leva curso.
*/

/** Os números de uma linha: disciplina ou assunto (§4.2). */
const rateLineShape = {
  /** Respostas, contando as repetidas. */
  answered: z.int().nonnegative(),
  correct: z.int().nonnegative(),
  /** Questões diferentes respondidas. */
  questions: z.int().nonnegative(),
  /** Questões cuja última resposta foi errada. */
  pendingErrors: z.int().nonnegative(),
}

/** Um assunto, com os números dele. */
export const performanceTopicSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  ...rateLineShape,
})

/** Uma disciplina, com os números dela e os assuntos respondidos (§4.1). */
export const performanceDisciplineSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  ...rateLineShape,
  topics: z.array(performanceTopicSchema),
})

/** Um dia ou uma semana da evolução (§5): `start` é o dia, ou a segunda da semana. */
export const performancePeriodSchema = z.object({
  start: z.iso.date(),
  answered: z.int().nonnegative(),
  correct: z.int().nonnegative(),
})

/** Uma tentativa numa questão, para "Ver suas respostas" (§6.3). */
export const performanceAttemptSchema = z.object({
  answeredAt: z.iso.datetime(),
  choiceIndex: z.int().nonnegative(),
  correct: z.boolean(),
  origin: answerOriginSchema,
})

/** Uma das questões que o aluno mais erra (§6). */
export const mostMissedQuestionSchema = z.object({
  questionId: z.uuid(),
  code: z.int().positive(),
  disciplineName: z.string().min(1),
  topicName: z.string().min(1),
  statementPreview: z.string(),
  wrong: z.int().positive(),
  attempts: z.int().positive(),
  lastCorrect: z.boolean(),
  /** Da mais recente à mais antiga. */
  history: z.array(performanceAttemptSchema),
})

/** Uma tentativa de simulado entregue (§7). */
export const mockExamHistoryItemSchema = z.object({
  attemptId: z.uuid(),
  mockExamId: z.uuid(),
  name: z.string().min(1),
  /** O nome curto do curso do simulado; nulo se o curso saiu do catálogo. */
  courseShortName: z.string().min(1).nullable(),
  finishedAt: z.iso.datetime(),
  correctCount: z.int().nonnegative(),
  questionCount: z.int().nonnegative(),
  timedOut: z.boolean(),
})

/** Um quiz respondido (§8). */
export const quizHistoryItemSchema = z.object({
  quizId: z.uuid(),
  name: z.string().min(1),
  disciplineName: z.string().min(1),
  itemCount: z.int().nonnegative(),
  seen: z.int().nonnegative(),
  mastered: z.int().nonnegative(),
  answers: z.int().nonnegative(),
  correct: z.int().nonnegative(),
  lastAnsweredAt: z.iso.datetime(),
})

/** O Desempenho inteiro. */
export const performanceSchema = z.object({
  /** Hoje em Brasília, no relógio real (§2.3). */
  today: z.iso.date(),
  /** Os números gerais (§3). */
  summary: z.object({
    answered: z.int().nonnegative(),
    correct: z.int().nonnegative(),
    questions: z.int().nonnegative(),
    mockExams: z.int().nonnegative(),
    flashcardReviews: z.int().nonnegative(),
    summariesReviewed: z.int().nonnegative(),
  }),
  disciplines: z.array(performanceDisciplineSchema),
  /** Do período mais antigo ao mais recente, com zeros (§5.1). */
  evolution: z.object({
    days: z.array(performancePeriodSchema),
    weeks: z.array(performancePeriodSchema),
  }),
  mostMissed: z.array(mostMissedQuestionSchema),
  mockExams: z.array(mockExamHistoryItemSchema),
  quizzes: z.array(quizHistoryItemSchema),
})
