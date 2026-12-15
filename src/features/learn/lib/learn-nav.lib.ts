// Types
import type { LearnDiscipline } from '../types/learn.types'

/*
  As disciplinas fechadas do Aprendizado (regras de Aprendizado, §2.5;
  decisão D33 do plano): quais começam abertas, abrir e fechar uma, e o que o
  cabeçalho fechado de cada disciplina resume.
*/

/** O que decide as disciplinas abertas: o endereço. */
export type OpenDisciplinesInput = {
  /** As disciplinas do índice, na ordem da classificação. */
  disciplines: readonly LearnDiscipline[]
  /** As disciplinas abertas no endereço; `undefined` quando o aluno ainda não abriu nem fechou nenhuma. */
  open: readonly string[] | undefined
  /** O assunto do endereço, se houver. */
  topicId: string | undefined
}

/**
 * As disciplinas abertas (§2.5): as do endereço, quando o aluno já abriu ou
 * fechou alguma; senão, a do assunto do endereço; sem assunto, nenhuma. Só
 * entram ids de disciplinas do índice, na ordem dele.
 *
 * @param input - O índice, as abertas e o assunto do endereço.
 * @returns Os ids das disciplinas abertas.
 */
export function openDisciplineIds(input: OpenDisciplinesInput): string[] {
  const { disciplines, open, topicId } = input
  if (open !== undefined) {
    const wanted = new Set(open)
    return disciplines.filter((discipline) => wanted.has(discipline.id)).map(({ id }) => id)
  }
  if (topicId === undefined) return []
  const owner = disciplines.find((discipline) =>
    discipline.topics.some((topic) => topic.id === topicId),
  )
  return owner ? [owner.id] : []
}

/**
 * Abre a disciplina fechada, ou fecha a aberta (§2.5), sem mexer nas outras.
 *
 * @param open - As disciplinas abertas.
 * @param disciplineId - A disciplina clicada.
 * @returns As abertas depois do clique.
 */
export function toggleDiscipline(open: readonly string[], disciplineId: string): string[] {
  return open.includes(disciplineId)
    ? open.filter((id) => id !== disciplineId)
    : [...open, disciplineId]
}

/** O que o cabeçalho fechado da disciplina resume (§2.5). */
export type DisciplineTotals = {
  /** Quantos assuntos a disciplina mostra. */
  topics: number
  /** Os resumos da disciplina. */
  summaries: number
  /** Os resumos revisados. */
  reviewed: number
}

/**
 * Os assuntos, os resumos e os revisados de uma disciplina (§2.5).
 *
 * @param discipline - A disciplina do índice.
 * @returns As contagens.
 */
export function disciplineTotals(discipline: LearnDiscipline): DisciplineTotals {
  return discipline.topics.reduce<DisciplineTotals>(
    (totals, topic) => ({
      topics: totals.topics + 1,
      summaries: totals.summaries + topic.summaryCount,
      reviewed: totals.reviewed + topic.reviewedCount,
    }),
    { topics: 0, summaries: 0, reviewed: 0 },
  )
}
