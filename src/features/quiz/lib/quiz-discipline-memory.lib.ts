// Constants
import { NO_COURSE_SCOPE } from '#/shared/constants/student-query-keys.constant'

// Lib
import { ALL_QUIZ_DISCIPLINES } from './quiz-list.lib'

// Types
import type { QuizDisciplineGroup } from '../types/quiz.types'

/*
  A disciplina lembrada na lista de quizzes (regras de Quiz, §2.5; decisão
  D49 do plano): a última escolha do seletor, por conta e por curso, guardada
  no navegador. Sem curso, a lembrança fica numa chave "sem curso" (`none`;
  §2.6). Guarda só o id da disciplina (desde a D66, a do edital do curso;
  a lembrança antiga, da disciplina do sistema, não tem quiz no curso e é
  esquecida, §2.8), ou `all` para "Todos". Tudo é
  tolerante: sem `window`, em aba anônima ou com a cota cheia, ler devolve
  nulo e gravar não faz nada.
*/

const KEY_PREFIX = 'student.quiz.discipline.'

/**
 * A chave da lembrança de uma conta num curso, ou sem curso.
 *
 * @param userId - O id da conta (o aluno demo, no protótipo).
 * @param courseId - O curso, ou `null` sem curso.
 * @returns A chave no `localStorage`.
 */
export function quizDisciplineStorageKey(userId: string, courseId: string | null): string {
  return `${KEY_PREFIX}${userId}.${courseId ?? NO_COURSE_SCOPE}`
}

/**
 * A escolha lembrada.
 *
 * @param key - A chave da conta e do curso.
 * @returns O id da disciplina, `all` para "Todos", ou nulo sem lembrança.
 */
export function readRememberedQuizDiscipline(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw && raw.trim() ? raw : null
  } catch {
    return null
  }
}

/**
 * Grava a escolha, ou a esquece com nulo.
 *
 * @param key - A chave da conta e do curso.
 * @param value - O id da disciplina, `all`, ou nulo para esquecer.
 */
export function writeRememberedQuizDiscipline(key: string, value: string | null): void {
  if (typeof window === 'undefined') return
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    // Sem armazenamento: a escolha vale só nesta tela.
  }
}

/** Se a disciplina tem quiz no curso. */
function hasQuizzes(groups: readonly QuizDisciplineGroup[], id: string | null | undefined) {
  return !!id && groups.some((group) => group.disciplineId === id)
}

/**
 * A disciplina em vigor (§2.4 e §2.5): a do endereço, se tem quiz no curso;
 * senão, a lembrada, se tem; senão, "Todos" (`undefined`).
 *
 * @param groups - Os quizzes do curso por disciplina.
 * @param fromAddress - A disciplina do endereço, se houver.
 * @param remembered - A escolha lembrada, se houver.
 * @returns A disciplina, ou `undefined` para "Todos".
 */
export function pickQuizDiscipline(
  groups: readonly QuizDisciplineGroup[],
  fromAddress: string | undefined,
  remembered: string | null,
): string | undefined {
  if (hasQuizzes(groups, fromAddress)) return fromAddress
  if (hasQuizzes(groups, remembered)) return remembered ?? undefined
  return undefined
}

/**
 * Se a lembrança deve ser esquecida (§2.5): é uma disciplina que não tem
 * mais quiz no curso. "Todos" e a falta de lembrança ficam como estão.
 *
 * @param groups - Os quizzes do curso por disciplina, já carregados.
 * @param remembered - A escolha lembrada.
 * @returns Se a lembrança deve sair.
 */
export function isStaleQuizDiscipline(
  groups: readonly QuizDisciplineGroup[],
  remembered: string | null,
): boolean {
  return (
    remembered !== null && remembered !== ALL_QUIZ_DISCIPLINES && !hasQuizzes(groups, remembered)
  )
}
