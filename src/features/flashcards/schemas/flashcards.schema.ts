import { z } from 'zod'

/*
  O contrato de Flashcards (regras de Flashcards; ADR 0005, decisões 1 e 2):
  o baralho do curso com o lote do dia, a fila de uma sessão e a gravação de
  "sabia" ou "não sabia". As rotas de mock devolvem estes formatos.
*/

/** A situação de um card para o aluno (§3.4). */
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
  courseId: z.uuid(),
  /** Hoje em Brasília. */
  today: z.iso.date(),
  /** O limite do lote do dia (§4.1). */
  perDay: z.int().nonnegative(),
  /** O que falta do lote hoje (§4.3). */
  remainingToday: z.int().nonnegative(),
  /** Os cards do baralho revisados hoje (§4.3 e §4.4). */
  reviewedToday: z.int().nonnegative(),
  counts: flashcardCountsSchema,
  disciplines: z.array(deckDisciplineSchema),
})

/** De onde vem a fila da sessão (§5.1). */
export const flashcardSessionModeSchema = z.enum(['today', 'topic'])

/** Um card da sessão: a frente, o verso e de onde ele é (§5.2). */
export const sessionCardSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  topicName: z.string().min(1),
  disciplineName: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  status: flashcardStatusSchema,
})

/** `GET /flashcards/session?courseId=&mode=&topicId=`: a fila da sessão (§5.1). */
export const flashcardSessionSchema = z.object({
  mode: flashcardSessionModeSchema,
  topicId: z.uuid().nullable(),
  cards: z.array(sessionCardSchema),
})

/** Corpo de `POST /flashcards/:id/reviews` (§5.3). */
export const reviewFlashcardPayloadSchema = z.object({ knew: z.boolean() })

/** O estado do card depois da revisão (§3.2 e §3.3). */
export const reviewFlashcardResultSchema = z.object({
  flashcardId: z.uuid(),
  knew: z.boolean(),
  reviewedAt: z.iso.datetime(),
  box: z.int().min(1).max(5),
  dueOn: z.iso.date(),
  status: flashcardStatusSchema,
})
