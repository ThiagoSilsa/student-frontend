import { z } from 'zod'

// Shared schemas
import { questionsShortcutScopeSchema } from '#/shared/schemas/questions-shortcut.schema'

/*
  O contrato das questões mais erradas de um caderno de erros (regras de
  Cadernos, §5.7 a §5.10; ADR 0004, adendo de 2026-12-15):
  `GET /notebooks/:id/errors?courseId=`.
*/

/** O assunto principal da questão, com quantas questões o têm (§5.9 e §5.14). */
export const notebookErrorTopicSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  disciplineName: z.string().min(1),
  /**
   * Onde "Resolver o assunto" abre Questões (§5.14, D70): `course` quando o
   * curso pedido tem questão do assunto; `all` ("Todas as questões") quando
   * não tem; `null` sem curso.
   */
  questionsScope: questionsShortcutScopeSchema,
  /**
   * As questões com o assunto entre os seus, no recorte de `questionsScope`
   * (o curso; o catálogo inteiro com `all` ou sem curso); zero desabilita
   * "Resolver o assunto".
   */
  questionCount: z.int().nonnegative(),
  /**
   * O assunto no Aprendizado do curso pedido, para "Estudar assunto" (§5.10):
   * `null` sem curso (§5.13, D68) ou sem resumo nem mapa; senão, o resumo do
   * subassunto da questão, se houver. A tela só mostra o que vem.
   */
  learn: z.object({ summaryId: z.uuid().nullable() }).nullable(),
})

/** Uma questão do caderno de erros, com os erros do aluno (§5.7). */
export const notebookErrorItemSchema = z.object({
  questionId: z.uuid(),
  code: z.int().positive(),
  /** A posição da questão no caderno, a partir de 1. */
  position: z.int().positive(),
  /** As vezes que o aluno errou, no histórico inteiro. */
  errorCount: z.int().nonnegative(),
  lastErrorAt: z.iso.datetime().nullable(),
  /** Acertada depois do erro que a pôs no caderno (§6.5). */
  recovered: z.boolean(),
  topic: notebookErrorTopicSchema,
})

/** As questões do caderno, da mais errada à menos errada (§5.7). */
export const notebookErrorsSchema = z.object({
  notebookId: z.uuid(),
  data: z.array(notebookErrorItemSchema),
  count: z.int().nonnegative(),
})
