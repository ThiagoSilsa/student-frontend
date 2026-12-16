import { z } from 'zod'

// Shared schemas
import {
  mindMapNodeSchema,
  studyPointSchema,
  summarySectionSchema,
} from '#/shared/schemas/study-catalog.schema'

/*
  O contrato do Aprendizado (regras de Aprendizado; ADR 0005, decisões 3 e
  5): o índice leve do curso, o assunto inteiro com os resumos e o mapa, a
  busca nos resumos e a marcação de revisado. As rotas de mock devolvem estes
  formatos.
*/

/** Um assunto no índice (§2.2). */
export const learnTopicSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  summaryCount: z.int().nonnegative(),
  reviewedCount: z.int().nonnegative(),
  hasMindMap: z.boolean(),
})

/** Uma disciplina no índice, com os assuntos na ordem da classificação (§2.2). */
export const learnDisciplineSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  topics: z.array(learnTopicSchema),
})

/** `GET /learn?courseId=`: o índice do curso (§2). */
export const learnIndexSchema = z.object({
  courseId: z.uuid().nullable(),
  disciplines: z.array(learnDisciplineSchema),
})

/** O revisado de um resumo: a data da última marcação, ou nulo (§5). */
export const summaryReviewStateSchema = z.object({ reviewedAt: z.iso.datetime() }).nullable()

/**
 * O que "Treinar este assunto" abre (§4): o assunto e, quando o resumo tem
 * subassunto com questões no curso, o subassunto; e quantas questões entram.
 */
export const summaryPracticeSchema = z.object({
  topicId: z.uuid(),
  subtopicId: z.uuid().nullable(),
  questionCount: z.int().nonnegative(),
})

/** Um resumo do assunto aberto (§3). */
export const learnSummarySchema = z.object({
  id: z.uuid(),
  order: z.int().positive(),
  title: z.string().min(1),
  articles: z.string(),
  idea: z.string().min(1),
  sections: z.array(summarySectionSchema),
  pitfalls: z.array(studyPointSchema),
  mnemonic: z.string().nullable(),
  pointCount: z.int().nonnegative(),
  review: summaryReviewStateSchema,
  practice: summaryPracticeSchema,
})

/** Um ramo do mapa, com o resumo do curso a que ele leva (§6.3). */
export const learnMindMapBranchSchema = mindMapNodeSchema.extend({
  summaryId: z.uuid().nullable(),
})

/** O mapa mental do assunto (§6). */
export const learnMindMapSchema = z.object({
  center: z.string().min(1),
  subtitle: z.string(),
  branches: z.array(learnMindMapBranchSchema),
})

/** `GET /learn/topics/:id?courseId=`: o assunto aberto (§2.3, §3 e §6). */
export const learnTopicViewSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  disciplineName: z.string().min(1),
  summaries: z.array(learnSummarySchema),
  mindMap: learnMindMapSchema.nullable(),
})

/** Um ponto encontrado pela busca (§7.2). */
export const searchPointSchema = z.object({
  text: z.string().min(1),
  article: z.string().nullable(),
  excerpts: z.array(z.string()),
  doctrine: z.boolean(),
  example: z.string().nullable(),
})

/** Os pontos encontrados num resumo (§7.2). */
export const searchGroupSchema = z.object({
  summaryId: z.uuid(),
  summaryTitle: z.string().min(1),
  topicId: z.uuid(),
  topicName: z.string().min(1),
  points: z.array(searchPointSchema),
})

/** `GET /learn/search?courseId=&q=`: o resultado da busca (§7). */
export const learnSearchResultSchema = z.object({
  query: z.string(),
  /** Todos os pontos encontrados, mesmo os que passaram do limite. */
  total: z.int().nonnegative(),
  /** Se o resultado parou no limite de pontos (§7.2). */
  truncated: z.boolean(),
  groups: z.array(searchGroupSchema),
})

/** Corpo de `PUT /learn/summaries/:id/review` (§5). */
export const summaryReviewPayloadSchema = z.object({ reviewed: z.boolean() })

/** A resposta da marcação (§5.2). */
export const summaryReviewResultSchema = z.object({
  summaryId: z.uuid(),
  reviewed: z.boolean(),
  reviewedAt: z.iso.datetime(),
})
