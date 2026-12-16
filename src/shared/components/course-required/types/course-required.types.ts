/**
 * As partes que só existem com um curso (regras de cursos e recorte, §3.4,
 * §5.14 e, desde a D65, §5.17): cada uma tem o próprio título e o próprio
 * motivo.
 */
export const COURSE_REQUIRED_PARTS = [
  'mock-exams',
  'ranking',
  'class',
  'learn',
  'flashcards',
  'quiz',
] as const

/** Uma parte que pede um curso. */
export type CourseRequiredPart = (typeof COURSE_REQUIRED_PARTS)[number]

/** Props do estado de escolher curso. */
export type CourseRequiredStateProps = {
  /** A parte que pede o curso: decide o título e o motivo. */
  part: CourseRequiredPart
  className?: string
}

/** Props da linha curta de escolher curso, ao lado de uma tabela. */
export type CourseRequiredNoteProps = {
  part: CourseRequiredPart
  className?: string
}
