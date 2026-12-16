import { z } from 'zod'

import { courseSchema } from './study-catalog.schema'

/*
  O aluno logado e os cursos dele (regras de cursos e recorte, §5): o que a
  barra lateral, o seletor de curso e a escolha de cursos consomem. Contrato
  de `GET /me`, `GET /courses`, `GET /me/courses`, `PUT /me/courses` e
  `PUT /me/active-course`.
*/

/** O aluno logado, com os cursos e o curso ativo. */
export const meSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  /** Cursos do aluno, na ordem em que entrou neles. */
  courseIds: z.array(z.uuid()),
  /**
   * Nulo para o aluno sem curso: o que ainda não escolheu e o que removeu o
   * último (regras de cursos e recorte, §5.10). É um estado normal, não um
   * motivo para mandar à escolha de cursos.
   */
  activeCourseId: z.uuid().nullable(),
})

/**
 * O tamanho do conteúdo de um curso: quantos itens de cada tipo aparecem no
 * recorte dele (ADR 0002, adendo de 2026-12-14). O menu esconde o Quiz sem
 * quiz (regras de cursos e recorte, §5.8), e a escolha de cursos mostra o
 * tamanho (§5.5).
 */
export const courseContentCountsSchema = z.object({
  questions: z.int().nonnegative(),
  summaries: z.int().nonnegative(),
  mindMaps: z.int().nonnegative(),
  quizzes: z.int().nonnegative(),
  flashcards: z.int().nonnegative(),
  mockExams: z.int().nonnegative(),
})

/** Um curso como as listas de cursos o devolvem: o curso e o tamanho do conteúdo. */
export const studentCourseSchema = courseSchema.extend({
  contentCounts: courseContentCountsSchema,
})

/**
 * Lista de cursos, no envelope de listas da API. Na busca do catálogo
 * (`GET /courses?search=`), `count` é o total encontrado, que pode passar do
 * que `data` traz (regras de cursos e recorte, §5.9).
 */
export const courseListSchema = z.object({
  data: z.array(studentCourseSchema),
  count: z.int().nonnegative(),
})

/** Corpo de `PUT /me/courses`: os cursos escolhidos, talvez nenhum (§5.10, D57). */
export const updateMyCoursesSchema = z.object({
  courseIds: z.array(z.uuid()),
})

/** Corpo de `PUT /me/active-course` (§5.2). */
export const updateActiveCourseSchema = z.object({
  courseId: z.uuid(),
})
