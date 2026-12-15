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

/**
 * A escolha pode ser confirmada? Só com ao menos um curso: a tela é para
 * escolher, e remover todos os cursos é em Minha conta (§5.11, premissa).
 *
 * @param selected - Os cursos marcados.
 * @returns `true` com ao menos um curso.
 */
export function canConfirmSelection(selected: readonly string[]): boolean {
  return selected.length > 0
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
