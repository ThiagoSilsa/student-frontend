// Types
import type { DeckDiscipline, FlashcardCounts } from '../types/flashcards.types'

/*
  As disciplinas fechadas do baralho (regras de Flashcards, §2.4; D45): o
  que o cabeçalho fechado de cada disciplina resume. Quais começam abertas e
  abrir ou fechar uma ficam em `shared/lib/open-groups.lib.ts`, como no
  Aprendizado.
*/

/** O que o cabeçalho fechado da disciplina resume (§2.4). */
export type DeckDisciplineTotals = {
  /** Quantos assuntos a disciplina mostra. */
  topics: number
  /** As contagens dos assuntos, somadas. */
  counts: FlashcardCounts
}

/**
 * Os assuntos e as contagens de uma disciplina do baralho (§2.4).
 *
 * @param discipline - A disciplina do baralho.
 * @returns Os assuntos e as contagens somadas.
 */
export function deckDisciplineTotals(discipline: DeckDiscipline): DeckDisciplineTotals {
  return discipline.topics.reduce<DeckDisciplineTotals>(
    (totals, { counts }) => ({
      topics: totals.topics + 1,
      counts: {
        total: totals.counts.total + counts.total,
        new: totals.counts.new + counts.new,
        learning: totals.counts.learning + counts.learning,
        mastered: totals.counts.mastered + counts.mastered,
        due: totals.counts.due + counts.due,
      },
    }),
    { topics: 0, counts: { total: 0, new: 0, learning: 0, mastered: 0, due: 0 } },
  )
}
