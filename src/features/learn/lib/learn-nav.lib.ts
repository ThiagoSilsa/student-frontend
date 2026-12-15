// Types
import type { LearnDiscipline } from '../types/learn.types'

/*
  As disciplinas fechadas do Aprendizado (regras de Aprendizado, §2.5;
  decisão D33 do plano): o que o cabeçalho fechado de cada disciplina resume.
  Quais começam abertas e abrir ou fechar uma ficam em
  `shared/lib/open-groups.lib.ts`, que Flashcards também usa (D45).
*/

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
