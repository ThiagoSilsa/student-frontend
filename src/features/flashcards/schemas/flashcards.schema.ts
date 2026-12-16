import { z } from 'zod'

// Shared schemas
import { flashcardGradeSchema } from '#/shared/schemas/student-activity.schema'

/*
  O contrato de Flashcards (regras de Flashcards; ADR 0005, decisão 1 e adendo
  de 2026-12-15): o baralho do curso com o lote do dia, a fila de uma sessão e
  a gravação de um dos quatro botões. As rotas de mock devolvem estes formatos.
*/

/** A situação de um card para o aluno (§3.7). */
export const flashcardStatusSchema = z.enum(['new', 'learning', 'mastered'])

/** Quantos cards há em cada situação, e quantos estão vencidos hoje (§2.2 e §3). */
export const flashcardCountsSchema = z.object({
  total: z.int().nonnegative(),
  new: z.int().nonnegative(),
  learning: z.int().nonnegative(),
  mastered: z.int().nonnegative(),
  due: z.int().nonnegative(),
})

/** Um assunto do baralho, com as contagens (§2.2). */
export const deckTopicSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  counts: flashcardCountsSchema,
})

/** Uma disciplina do baralho, com os assuntos na ordem da classificação (§2.2). */
export const deckDisciplineSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  topics: z.array(deckTopicSchema),
})

/** `GET /flashcards?courseId=`: o baralho do curso e o lote do dia (§2 e §4). */
export const flashcardDeckSchema = z.object({
  courseId: z.uuid().nullable(),
  /** Hoje em Brasília. */
  today: z.iso.date(),
  /** O limite de cards novos do dia (§4.5). */
  perDay: z.int().nonnegative(),
  /** O que falta do lote hoje: os vencidos mais os novos (§4.6). */
  remainingToday: z.int().nonnegative(),
  /** Dos que faltam, os vencidos, para revisar (§4.6). */
  reviewToday: z.int().nonnegative(),
  /** Dos que faltam, os novos (§4.6). */
  newToday: z.int().nonnegative(),
  /** Os cards do baralho revisados hoje (§4.3 e §4.4). */
  reviewedToday: z.int().nonnegative(),
  /** Os cards que voltam em minutos e ainda não venceram (§4.7). */
  returningCount: z.int().nonnegative(),
  /** Quando o próximo deles vence, ou nulo (§4.7). */
  nextReturnAt: z.iso.datetime().nullable(),
  counts: flashcardCountsSchema,
  disciplines: z.array(deckDisciplineSchema),
})

/** De onde vem a fila da sessão (§5.1). */
export const flashcardSessionModeSchema = z.enum(['today', 'topic'])

/** Quando o card volta: em minutos ou em dias (§5.6 e §5.10). */
export const flashcardIntervalSchema = z.object({
  unit: z.enum(['minutes', 'days']),
  value: z.int().positive(),
})

/** Quando o card volta, para cada botão (§3.9, §5.6 e §5.10). */
export const nextIntervalsSchema = z.object({
  again: flashcardIntervalSchema,
  hard: flashcardIntervalSchema,
  good: flashcardIntervalSchema,
  easy: flashcardIntervalSchema,
})

/** Um card da sessão: a frente, o verso, de onde ele é e os intervalos dos botões (§5.2 e §5.6). */
export const sessionCardSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  topicName: z.string().min(1),
  disciplineName: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  status: flashcardStatusSchema,
  nextIntervals: nextIntervalsSchema,
})

/** `GET /flashcards/session?courseId=&mode=&topicId=`: a fila da sessão (§5.1). */
export const flashcardSessionSchema = z.object({
  mode: flashcardSessionModeSchema,
  topicId: z.uuid().nullable(),
  cards: z.array(sessionCardSchema),
})

/** Corpo de `POST /flashcards/:id/reviews`: o botão (§5.6). */
export const reviewFlashcardPayloadSchema = z.object({ grade: flashcardGradeSchema })

/**
 * O estado do card depois da revisão (§3.5, §3.6, §3.9 e §3.10), com os
 * intervalos dos botões na próxima revisão (para a volta na sessão, §5.9, e
 * "Rever os que errei", §5.8). `dueAt` é quando o card vence; com o intervalo
 * em minutos, a sessão espera por ele.
 */
export const reviewFlashcardResultSchema = z.object({
  flashcardId: z.uuid(),
  grade: flashcardGradeSchema,
  knew: z.boolean(),
  reviewedAt: z.iso.datetime(),
  interval: flashcardIntervalSchema,
  ease: z.number().min(1.3),
  dueAt: z.iso.datetime(),
  dueOn: z.iso.date(),
  status: flashcardStatusSchema,
  nextIntervals: nextIntervalsSchema,
})
