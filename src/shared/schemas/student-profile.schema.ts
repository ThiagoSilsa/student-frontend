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
  /** Nulo só para quem ainda não escolheu curso (§5.4). */
  activeCourseId: z.uuid().nullable(),
})

/** Lista de cursos, no envelope de listas da API. */
export const courseListSchema = z.object({
  data: z.array(courseSchema),
  count: z.int().nonnegative(),
})

/** Corpo de `PUT /me/courses`: os cursos escolhidos, ao menos um (§5.3). */
export const updateMyCoursesSchema = z.object({
  courseIds: z.array(z.uuid()).min(1),
})

/** Corpo de `PUT /me/active-course` (§5.2). */
export const updateActiveCourseSchema = z.object({
  courseId: z.uuid(),
})
