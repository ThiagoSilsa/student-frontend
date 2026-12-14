import { z } from 'zod'

// Shared schemas
import { quizGuideStepSchema } from '#/shared/schemas/study-catalog.schema'

/*
  O contrato do Quiz (regras de Quiz; ADR 0005, decisão 4). O item chega sem a
  resposta, a dica, os trechos e as explicações; a correção vem no envio. O
  histórico do aluno é global (§6.1): o mesmo quiz em dois cursos dá os mesmos
  números.
*/

/** Os dois tipos (§3). */
export const quizKindSchema = z.enum(['classify', 'choice'])

/** Os números do aluno num quiz (§4.1 e §6.2). */
export const quizStatsSchema = z.object({
  itemCount: z.int().positive(),
  /** Itens com ao menos uma resposta. */
  seen: z.int().nonnegative(),
  /** Itens cuja última resposta foi certa. */
  mastered: z.int().nonnegative(),
  /** Itens cuja última resposta foi errada. */
  pendingErrors: z.int().nonnegative(),
  /** Respostas dadas, contando as repetidas. */
  answers: z.int().nonnegative(),
})

/** Um quiz na lista do curso (§2.2). */
export const quizListItemSchema = z.object({
  id: z.uuid(),
  kind: quizKindSchema,
  name: z.string().min(1),
  title: z.string().min(1),
  about: z.string().min(1),
  stats: quizStatsSchema,
})

/** Os quizzes de uma disciplina, na ordem do catálogo (§2.2). */
export const quizDisciplineGroupSchema = z.object({
  disciplineId: z.uuid(),
  disciplineName: z.string().min(1),
  quizzes: z.array(quizListItemSchema).min(1),
})

/** `GET /quizzes?courseId=`: os quizzes do curso por disciplina. */
export const quizListSchema = z.object({
  data: z.array(quizDisciplineGroupSchema),
})

/** O estado do aluno num item, sem dizer a resposta (§4.4 e §6.2). */
export const quizItemStateSchema = z.object({
  attempts: z.int().nonnegative(),
  mastered: z.boolean(),
  pendingError: z.boolean(),
})

/** Um item de classificar, sem a lista certa (§3.1). */
export const classifyItemViewSchema = z.object({
  id: z.uuid(),
  text: z.string().min(1),
  state: quizItemStateSchema,
})

/** Um item de escolher, sem a opção certa (§3.2). */
export const choiceItemViewSchema = z.object({
  id: z.uuid(),
  group: z.string().min(1),
  context: z.string().min(1),
  prompt: z.string().nullable(),
  /** Na ordem do item; a tela sorteia quando o quiz não tem ordem fixa. */
  options: z.array(z.string().min(1)).min(2),
  state: quizItemStateSchema,
})

/** Uma linha do domínio por lista ou por grupo (§4.3). */
export const quizBreakdownLineSchema = z.object({
  /** A chave da lista (classificar) ou o nome do grupo (escolher). */
  key: z.string().min(1),
  label: z.string().min(1),
  itemCount: z.int().positive(),
  mastered: z.int().nonnegative(),
})

/** Uma lista do quiz de classificar (§3.1). */
export const quizListOptionSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  plural: z.string().min(1),
})

const quizDetailBaseShape = {
  id: z.uuid(),
  name: z.string().min(1),
  title: z.string().min(1),
  about: z.string().min(1),
  description: z.string().min(1),
  fixedOptionOrder: z.boolean(),
  disciplineName: z.string().min(1),
  guide: z.array(quizGuideStepSchema),
  stats: quizStatsSchema,
  breakdown: z.array(quizBreakdownLineSchema),
}

/** `GET /quizzes/:id?courseId=` de um quiz de classificar. */
export const classifyQuizDetailSchema = z.object({
  ...quizDetailBaseShape,
  kind: z.literal('classify'),
  prompt: z.string().min(1),
  lists: z.array(quizListOptionSchema).min(2),
  items: z.array(classifyItemViewSchema).min(1),
})

/** `GET /quizzes/:id?courseId=` de um quiz de escolher. */
export const choiceQuizDetailSchema = z.object({
  ...quizDetailBaseShape,
  kind: z.literal('choice'),
  items: z.array(choiceItemViewSchema).min(1),
})

/** O quiz, sem as respostas (ADR 0005, decisão 4). */
export const quizDetailSchema = z.discriminatedUnion('kind', [
  classifyQuizDetailSchema,
  choiceQuizDetailSchema,
])

/** Corpo de `POST /quizzes/:id/answers` (§5.2). */
export const quizAnswerPayloadSchema = z.object({
  itemId: z.uuid(),
  /** A chave da lista (classificar) ou o texto da opção (escolher). */
  answer: z.string().min(1),
})

/** Um item parecido de outra lista, no "Compare com" (§5.2). */
export const quizTwinSchema = z.object({
  text: z.string().min(1),
  article: z.string().min(1),
  answer: z.string().min(1),
})

/** O porquê de uma opção errada (§5.2). */
export const quizWrongOptionSchema = z.object({
  option: z.string().min(1),
  reason: z.string().min(1),
})

/** A correção de um item, que a resposta devolve (§5.2). */
export const quizCorrectionSchema = z.object({
  itemId: z.uuid(),
  correct: z.boolean(),
  /** O que o aluno marcou. */
  given: z.string().min(1),
  /** A resposta certa: a chave da lista ou o texto da opção. */
  answer: z.string().min(1),
  article: z.string().nullable(),
  hint: z.string().nullable(),
  /** Classificar: os gêmeos; escolher: vazio. */
  twins: z.array(quizTwinSchema),
  /** Escolher: o trecho da lei; classificar: vazio. */
  excerpts: z.array(z.string()),
  doctrine: z.string().nullable(),
  wrongOptions: z.array(quizWrongOptionSchema),
  /** O histórico do aluno no item, contando esta resposta (§5.2). */
  history: z.object({
    attempts: z.int().positive(),
    correctCount: z.int().nonnegative(),
  }),
})
