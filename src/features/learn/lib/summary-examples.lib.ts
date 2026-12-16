// Types
import type { LearnSummary } from '../types/learn.types'

/**
 * Se algum resumo do assunto tem história "Na prática" (regras de
 * Aprendizado, §3.5): só então a página mostra o aviso e o botão de abrir
 * todas.
 *
 * @param summaries - Os resumos do assunto.
 * @returns Se há ao menos uma história.
 */
export function hasPracticeExamples(summaries: readonly LearnSummary[]): boolean {
  return summaries.some(
    (summary) =>
      summary.sections.some(
        (section) =>
          Boolean(section.example) || (section.items ?? []).some((item) => Boolean(item.example)),
      ) || summary.pitfalls.some((item) => Boolean(item.example)),
  )
}
