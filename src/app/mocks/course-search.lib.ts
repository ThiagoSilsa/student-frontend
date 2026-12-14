// Mocks
import { normalizeSearch } from '#/shared/mocks'

// Types
import type { Course } from '#/shared/types/study-catalog.types'

/**
 * O texto em que a busca procura: nome, nome curto, banca e cargo (regras de
 * cursos e recorte, §5.9).
 *
 * @param course - Curso.
 * @returns O texto normalizado.
 */
function searchableText(course: Course): string {
  return normalizeSearch(
    [course.name, course.shortName, course.board, course.position].filter(Boolean).join(' '),
  )
}

/**
 * Busca no catálogo de cursos (§5.9): sem diferenciar maiúsculas e acentos, o
 * curso precisa ter todas as palavras; em ordem alfabética. A página sai de
 * `paginateRows`, na rota.
 *
 * @param courses - O catálogo.
 * @param search - O que o aluno digitou; vazio devolve tudo.
 * @returns Os cursos encontrados, em ordem.
 */
export function searchCourses(courses: readonly Course[], search: string): Course[] {
  const words = normalizeSearch(search).split(/\s+/).filter(Boolean)
  return courses
    .filter((course) => {
      const text = searchableText(course)
      return words.every((word) => text.includes(word))
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}
