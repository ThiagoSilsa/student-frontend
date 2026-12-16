/*
  A seleção da tela de escolha de cursos (regras de cursos e recorte, §5.5).
  A ordem importa: é a ordem em que o aluno entrou nos cursos, e o primeiro
  vira o ativo quando o ativo sai (§5.3).
*/

/**
 * Marca ou desmarca um curso. Um curso novo entra no fim; os outros mantêm a ordem.
 *
 * @param selected - Os cursos marcados, em ordem.
 * @param courseId - O curso clicado.
 * @returns A seleção nova.
 */
export function toggleCourseSelection(selected: readonly string[], courseId: string): string[] {
  return selected.includes(courseId)
    ? selected.filter((id) => id !== courseId)
    : [...selected, courseId]
}

/** O que a linha ao lado de "Confirmar" diz (§5.15). */
export type SelectionNote = 'selected' | 'enter-without-course' | 'leave-all-courses'

/**
 * A linha ao lado de "Confirmar" (§5.15; D59): a escolha se confirma também
 * sem curso, e a linha diz o que acontece. Com cursos marcados, quantos; sem
 * nenhum, que o aluno entra sem curso ou, se tinha cursos, que sai de todos.
 *
 * @param current - Os cursos do aluno.
 * @param selected - Os cursos marcados.
 * @returns A frase a mostrar.
 */
export function selectionNote(
  current: readonly string[],
  selected: readonly string[],
): SelectionNote {
  if (selected.length > 0) return 'selected'
  return current.length > 0 ? 'leave-all-courses' : 'enter-without-course'
}

/**
 * A seleção mudou em relação aos cursos do aluno? Só a composição conta: a
 * ordem dos que ficam é a mesma.
 *
 * @param current - Os cursos do aluno.
 * @param selected - Os cursos marcados.
 * @returns `true` quando algum curso entrou ou saiu.
 */
export function hasSelectionChanged(
  current: readonly string[],
  selected: readonly string[],
): boolean {
  if (current.length !== selected.length) return true
  const set = new Set(current)
  return selected.some((id) => !set.has(id))
}

/**
 * Guarda os cursos já vistos, para a faixa "Escolhidos" mostrar um curso
 * marcado mesmo quando a busca não o traz (§5.9).
 *
 * @param known - Os cursos já vistos, por id.
 * @param courses - Os cursos que acabaram de chegar.
 * @returns O mesmo mapa quando nada é novo; um mapa novo quando algo mudou.
 */
export function rememberCourses<T extends { id: string }>(
  known: ReadonlyMap<string, T>,
  courses: readonly T[],
): ReadonlyMap<string, T> {
  if (courses.every((course) => known.get(course.id) === course)) return known
  const next = new Map(known)
  for (const course of courses) next.set(course.id, course)
  return next
}
