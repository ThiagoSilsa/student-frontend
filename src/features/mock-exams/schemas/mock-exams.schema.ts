import { z } from 'zod'

// Schemas
import { cutoffSchema } from '#/shared/schemas/study-catalog.schema'
import { summaryRefSchema } from '#/shared/schemas/summary-content.schema'

/*
  O contrato de Simulados (regras de Simulados; ADR 0004, decisões 5 e 6). A
  nota e o corte vêm prontos do servidor: a tela só os mostra.
*/

/** O resultado do corte: aprovado, eliminado ou sem veredito (§6.4). */
export const mockExamVerdictSchema = z.enum(['passed', 'failed', 'inconclusive'])

/** Uma tentativa entregue, em resumo (§8). */
export const attemptSummarySchema = z.object({
  id: z.uuid(),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime(),
  timedOut: z.boolean(),
  points: z.number().nonnegative(),
  maxPoints: z.number().positive(),
  correctCount: z.int().nonnegative(),
  questionCount: z.int().positive(),
  /** Nulo quando o curso não tem corte no edital. */
  verdict: mockExamVerdictSchema.nullable(),
})

/** A tentativa em andamento e quando o tempo dela acaba (§2.2 e §3.2). */
export const inProgressAttemptSchema = z.object({
  attemptId: z.uuid(),
  expiresAt: z.iso.datetime(),
})

/** Um simulado na lista do curso (§2.2). */
export const mockExamListItemSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  questionCount: z.int().positive(),
  durationMinutes: z.int().positive(),
  alternatives: z.union([z.literal(4), z.literal(5)]),
  attemptCount: z.int().nonnegative(),
  lastAttempt: attemptSummarySchema.nullable(),
  inProgress: inProgressAttemptSchema.nullable(),
})

/** A lista de simulados do curso. */
export const mockExamListSchema = z.object({
  data: z.array(mockExamListItemSchema),
})

/** Uma seção do edital no simulado (§3.1): quantas tem aqui e na prova. */
export const compositionLineSchema = z.object({
  sectionId: z.uuid(),
  name: z.string().min(1),
  group: z.string().min(1).nullable(),
  questionCount: z.int().nonnegative(),
  examQuestions: z.int().positive(),
  weight: z.number().positive(),
})

/** O simulado, com as regras de antes de começar e as tentativas (§3 e §8). */
export const mockExamDetailSchema = z.object({
  id: z.uuid(),
  courseId: z.uuid(),
  courseName: z.string().min(1),
  name: z.string().min(1),
  questionCount: z.int().positive(),
  durationMinutes: z.int().positive(),
  alternatives: z.union([z.literal(4), z.literal(5)]),
  /** Os pontos da prova inteira, no edital. */
  totalPoints: z.number().positive(),
  /** Os pontos deste simulado. */
  maxPoints: z.number().positive(),
  /** Se o simulado tem a prova inteira (§6.3). */
  complete: z.boolean(),
  composition: z.array(compositionLineSchema),
  cutoff: cutoffSchema.nullable(),
  attempts: z.array(attemptSummarySchema),
  inProgress: inProgressAttemptSchema.nullable(),
})

/** Uma linha da nota como no edital (§6.1), com as seções que ela junta. */
export const scoreLineSchema = z.object({
  name: z.string().min(1),
  weight: z.number().positive(),
  questionCount: z.int().positive(),
  correctCount: z.int().nonnegative(),
  points: z.number().nonnegative(),
  maxPoints: z.number().positive(),
  /** O mínimo de pontos da linha no corte, ou nulo sem corte. */
  minimum: z.number().nullable(),
  parts: z.array(
    z.object({
      name: z.string().min(1),
      questionCount: z.int().positive(),
      correctCount: z.int().nonnegative(),
    }),
  ),
})

/** Uma condição do corte, com o resultado (§6.2). */
export const cutoffConditionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('percent'),
    percent: z.number().positive(),
    required: z.number().nonnegative(),
    achieved: z.boolean(),
  }),
  z.object({
    kind: z.literal('points'),
    required: z.number().nonnegative(),
    achieved: z.boolean(),
  }),
  z.object({
    kind: z.literal('line-minimum'),
    minimum: z.number().positive(),
    lines: z.array(z.string().min(1)),
    failing: z.array(z.string().min(1)),
    achieved: z.boolean(),
  }),
])

/** A nota e o corte de uma tentativa entregue (§6 e §7.1). */
export const attemptResultSchema = z.object({
  points: z.number().nonnegative(),
  maxPoints: z.number().positive(),
  totalPoints: z.number().positive(),
  complete: z.boolean(),
  /** As seções do edital sem todas as questões da prova (§6.3). */
  missingSections: z.array(z.string().min(1)),
  correctCount: z.int().nonnegative(),
  blankCount: z.int().nonnegative(),
  questionCount: z.int().positive(),
  lines: z.array(scoreLineSchema),
  conditions: z.array(cutoffConditionSchema),
  verdict: mockExamVerdictSchema.nullable(),
  noticeItem: z.string().min(1).nullable(),
  note: z.string().nullable(),
})

/** A correção de uma questão, só depois da entrega (§7.2). */
export const attemptCorrectionSchema = z.object({
  correctIndex: z.int().nonnegative(),
  article: z.string(),
  excerpts: z.array(z.string()),
  comment: z.string().min(1),
  /** Os resumos da questão, para "Revisar o assunto no resumo" (§7.4); vazio sem resumo. */
  summaries: z.array(summaryRefSchema),
})

/** Uma questão da prova, na ordem, com a marcação do aluno. */
export const attemptQuestionSchema = z.object({
  id: z.uuid(),
  code: z.int().positive(),
  sectionName: z.string().min(1),
  statement: z.string().min(1),
  alternatives: z.array(z.string().min(1)).min(4).max(5),
  choiceIndex: z.int().nonnegative().nullable(),
  correction: attemptCorrectionSchema.nullable(),
})

/** Uma tentativa: em andamento (a prova) ou entregue (o resultado). */
export const attemptViewSchema = z.object({
  id: z.uuid(),
  mockExamId: z.uuid(),
  mockExamName: z.string().min(1),
  courseId: z.uuid(),
  status: z.enum(['in_progress', 'finished']),
  startedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
  timedOut: z.boolean(),
  /** O curso do simulado não está mais entre os do aluno: só leitura (§2.4, D60). */
  courseLeft: z.boolean(),
  durationMinutes: z.int().positive(),
  questions: z.array(attemptQuestionSchema).min(1),
  result: attemptResultSchema.nullable(),
})

/** Salvar a marcação de uma questão (§4.2); nulo desmarca. */
export const saveChoicePayloadSchema = z.object({
  choiceIndex: z.int().nonnegative().nullable(),
})

/** A marcação salva. */
export const savedChoiceSchema = z.object({
  questionId: z.uuid(),
  choiceIndex: z.int().nonnegative().nullable(),
})

/** Entregar, com a marcação final de cada questão (§4.6). */
export const submitAttemptPayloadSchema = z.object({
  choices: z.array(savedChoiceSchema),
})
