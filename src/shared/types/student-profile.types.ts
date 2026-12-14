import type { z } from 'zod'

import type {
  courseContentCountsSchema,
  courseListSchema,
  meSchema,
  studentCourseSchema,
  updateActiveCourseSchema,
  updateMyCoursesSchema,
} from '../schemas/student-profile.schema'

/* Tipos do aluno logado e dos cursos dele, derivados dos schemas. */

export type Me = z.infer<typeof meSchema>
export type CourseContentCounts = z.infer<typeof courseContentCountsSchema>
export type StudentCourse = z.infer<typeof studentCourseSchema>
export type CourseList = z.infer<typeof courseListSchema>
export type UpdateMyCoursesRequest = z.infer<typeof updateMyCoursesSchema>
export type UpdateActiveCourseRequest = z.infer<typeof updateActiveCourseSchema>
