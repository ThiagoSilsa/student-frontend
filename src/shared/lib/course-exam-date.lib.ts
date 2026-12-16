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
 * A data da prova do curso (§2.1 e §2.4): com a marca de adiada, "Prova
 * adiada"; senão, a data; sem data, "Sem data marcada". A marca vale mais que
 * a data, como no Início (regras do Início, §2.4 e §2.7): a data que ficou
 * cadastrada de antes do adiamento não aparece como se valesse.
 *
 * @param course - O curso, com a data e a marca de adiada.
 * @returns O que dizer.
 */
export function courseExamDateStatus(
  course: Pick<Course, 'examDate'> & { examPostponed?: boolean },
): CourseExamDateStatus {
  if (course.examPostponed) return { kind: 'postponed' }
  return course.examDate ? { kind: 'scheduled', date: course.examDate } : { kind: 'unscheduled' }
}
