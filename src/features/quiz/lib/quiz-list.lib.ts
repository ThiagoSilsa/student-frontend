// Types
import type { QuizDisciplineGroup } from '../types/quiz.types'

/*
  A escolha da disciplina na lista de quizzes (regras de Quiz, §2.4; decisão
  D34 do plano): "Todos" ou uma disciplina do curso ativo com quiz.
*/

/** O valor de "Todos" no seletor. */
export const ALL_QUIZ_DISCIPLINES = 'all'

/** Uma opção do seletor: "Todos" ou uma disciplina, com o número de quizzes. */
export type QuizDisciplineOption = {
  /** O id da disciplina, ou `all`. */
  id: string
  /** O nome da disciplina; `null` em "Todos", que a tela traduz. */
  name: string | null
  count: number
}

/** O que a lista mostra depois da escolha. */
export type QuizListSelection = {
  /** A disciplina escolhida, ou `all` quando ela não vale ou não foi escolhida. */
  selected: string
  /** Os grupos a mostrar, na ordem da classificação. */
  groups: QuizDisciplineGroup[]
  /** "Todos" e as disciplinas com quiz, na ordem da classificação. */
  options: QuizDisciplineOption[]
}

/**
 * A lista de quizzes com a disciplina do endereço (§2.4): a disciplina que
 * tem quiz no curso mostra só os dela; sem escolha, ou com uma que não vale
 * (link antigo, troca de curso), "Todos" mostra todos os grupos.
 *
 * @param groups - Os quizzes do curso por disciplina (§2.2).
 * @param disciplineId - A disciplina do endereço, se houver.
 * @returns A escolha em vigor, os grupos e as opções do seletor.
 */
export function selectQuizDiscipline(
  groups: readonly QuizDisciplineGroup[],
  disciplineId: string | undefined,
): QuizListSelection {
  const chosen = groups.find((group) => group.disciplineId === disciplineId)
  const total = groups.reduce((sum, group) => sum + group.quizzes.length, 0)
  return {
    selected: chosen ? chosen.disciplineId : ALL_QUIZ_DISCIPLINES,
    groups: chosen ? [chosen] : [...groups],
    options: [
      { id: ALL_QUIZ_DISCIPLINES, name: null, count: total },
      ...groups.map((group) => ({
        id: group.disciplineId,
        name: group.disciplineName,
        count: group.quizzes.length,
      })),
    ],
  }
}
