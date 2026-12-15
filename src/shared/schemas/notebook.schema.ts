import { z } from 'zod'

// Lib
import { isQuestionFilterName, toQuestionFilterLists } from '#/shared/lib/question-filter-lists.lib'

/*
  Contrato dos cadernos (regras de Cadernos; ADR 0004). Fica em `shared`
  porque duas features o usam: Cadernos lista e organiza, e Questões resolve
  o caderno, cria um caderno com os filtros e salva a questão num caderno,
  sem que uma importe a outra.
*/

/** Até quantas questões um caderno tem (regras de Cadernos, §2.4). */
export const NOTEBOOK_MAX_QUESTIONS = 500

/** O tamanho do nome do caderno (§2.4). */
export const NOTEBOOK_NAME_MAX_LENGTH = 80

/** O tipo do caderno: do aluno ou de erros da semana (§2.2). */
export const notebookKindSchema = z.enum(['custom', 'weekly_errors'])

/** Como o caderno do aluno nasceu: por filtro ou questão a questão (§3.1 e §3.2). */
export const notebookSourceSchema = z.enum(['filters', 'manual'])

/** Um valor de filtro como chega: um texto (antes da D36) ou uma lista. */
const filterValueSchema = z.union([z.string(), z.array(z.string())])

/**
 * Os filtros do caderno por filtro, como listas no nome do plural (§3.1;
 * regras de Questões, §3.9 e §3.11). O caderno gravado antes da D36, com um
 * valor por filtro e o nome no singular, é convertido na leitura.
 */
export const notebookFiltersSchema = z
  .record(z.string(), filterValueSchema)
  .transform((filters): Record<string, string[]> => toQuestionFilterLists(filters))

/** O nome do caderno: de 1 a 80 caracteres, sem os espaços das pontas (§2.4). */
export const notebookNameSchema = z.string().trim().min(1).max(NOTEBOOK_NAME_MAX_LENGTH)

/**
 * O caderno do aluno como o servidor guarda (ADR 0004, decisão 1): a lista
 * congelada de questões e, na origem por filtro, o curso e os filtros usados.
 * O progresso não é guardado: sai das respostas (decisão 2).
 */
export const notebookRecordSchema = z.object({
  id: z.uuid(),
  name: notebookNameSchema,
  source: notebookSourceSchema,
  courseId: z.uuid().nullable(),
  filters: notebookFiltersSchema.nullable(),
  questionIds: z.array(z.uuid()).max(NOTEBOOK_MAX_QUESTIONS),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

/** O reinício de um caderno: o progresso conta a partir dele (§4.5). */
export const notebookResetSchema = z.object({
  notebookId: z.uuid(),
  resetAt: z.iso.datetime(),
})

/** O progresso de um caderno, pela última resposta dada nele a cada questão (§4.4). */
export const notebookProgressSchema = z.object({
  answered: z.int().nonnegative(),
  correct: z.int().nonnegative(),
  wrong: z.int().nonnegative(),
})

/** Um caderno, como a tela o mostra (§6.2). */
export const notebookViewSchema = z.object({
  id: z.uuid(),
  kind: notebookKindSchema,
  /** O nome do caderno do aluno; o de erros é montado pela tela com a semana (§5.4). */
  name: z.string().min(1).nullable(),
  /** A segunda-feira da semana do caderno de erros (`AAAA-MM-DD`). */
  weekStart: z.iso.date().nullable(),
  source: notebookSourceSchema.nullable(),
  /** O curso em que o caderno por filtro foi criado. */
  course: z.object({ id: z.uuid(), name: z.string().min(1) }).nullable(),
  questionCount: z.int().nonnegative(),
  progress: notebookProgressSchema,
  /** Onde a resolução começa: a primeira questão ainda não respondida, a partir de 1 (§4.2). */
  nextPosition: z.int().positive(),
  solved: z.boolean(),
  /**
   * No caderno de erros, as questões que o aluno acertou depois do erro que
   * as pôs no caderno, em qualquer origem (§6.5); no caderno do aluno, nulo.
   */
  recoveredCount: z.int().nonnegative().nullable(),
  createdAt: z.iso.datetime(),
  resetAt: z.iso.datetime().nullable(),
})

/** O caderno com as questões, na ordem dele. */
export const notebookDetailSchema = notebookViewSchema.extend({
  questionIds: z.array(z.uuid()),
})

/** Os cadernos do aluno e os erros da semana em andamento (§5.6 e §6). */
export const notebookListSchema = z.object({
  data: z.array(notebookViewSchema),
  count: z.int().nonnegative(),
  /** A semana em andamento: quantas questões já erradas formam o próximo caderno (§5.6). */
  currentWeek: z.object({
    weekStart: z.iso.date(),
    wrongQuestions: z.int().nonnegative(),
  }),
})

/** Criar um caderno vazio, ou já com questões (§3.2 e §3.4). */
export const createManualNotebookPayloadSchema = z.object({
  source: z.literal('manual'),
  name: notebookNameSchema,
  questionIds: z.array(z.uuid()).max(NOTEBOOK_MAX_QUESTIONS),
})

/**
 * Criar um caderno com os filtros de Questões, no curso (§3.1), ou no
 * catálogo inteiro, sem curso: `courseId` nulo ou ausente (§5.11, D57). Os
 * filtros vão como listas; o valor único e o nome no singular, de antes da
 * D36, também valem. Um nome que não é de filtro recusa o envio.
 */
export const createFilterNotebookPayloadSchema = z.object({
  source: z.literal('filters'),
  name: notebookNameSchema,
  courseId: z.uuid().nullable().default(null),
  filters: z
    .record(z.string(), filterValueSchema)
    .refine((filters) => Object.keys(filters).every(isQuestionFilterName), {
      message: 'NOT_A_QUESTION_FILTER',
    })
    .transform((filters): Record<string, string[]> => toQuestionFilterLists(filters)),
  /** O instante da lista: o status das questões vale nele (regras de Cadernos, §3.1). */
  statusAt: z.iso.datetime().optional(),
})

/** O corpo de `POST /notebooks`. */
export const createNotebookPayloadSchema = z.discriminatedUnion('source', [
  createManualNotebookPayloadSchema,
  createFilterNotebookPayloadSchema,
])

/** Renomear (§3.3). */
export const renameNotebookPayloadSchema = z.object({ name: notebookNameSchema })

/** Acrescentar uma questão (§3.4). */
export const addNotebookQuestionPayloadSchema = z.object({ questionId: z.uuid() })

/** Os cadernos do aluno que têm a questão (§3.4). */
export const questionNotebooksSchema = z.object({
  questionId: z.uuid(),
  notebookIds: z.array(z.uuid()),
})
