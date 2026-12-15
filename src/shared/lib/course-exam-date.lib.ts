// Types
import type { Course } from '#/shared/types/study-catalog.types'

/*
  A data da prova de um curso, como a escolha de cursos e Minha conta a dizem
  (regras de cursos e recorte, §5.11; conta e privacidade, §5.5): a data, a
  prova adiada ou nenhuma data. Fica em `shared` porque as duas features a
  usam.
*/

/** O que dizer da data da prova. */
export type CourseExamDateStatus =
  { kind: 'scheduled'; date: string } | { kind: 'postponed' } | { kind: 'unscheduled' }

/**
 * A data da prova do curso (§2.1 e §2.4): com data, a data; sem data e com a
 * marca de adiada, "Prova adiada"; sem data nem marca, "Sem data marcada". A
 * data cadastrada vale mais que a marca: a equipe cadastra a nova data e tira
 * a marca.
 *
 * @param course - O curso, com a data e a marca de adiada.
 * @returns O que dizer.
 */
export function courseExamDateStatus(
  course: Pick<Course, 'examDate'> & { examPostponed?: boolean },
): CourseExamDateStatus {
  if (course.examDate) return { kind: 'scheduled', date: course.examDate }
  return course.examPostponed ? { kind: 'postponed' } : { kind: 'unscheduled' }
}
