// Lib
import { accuracyOf } from '#/shared/lib/weekly-ranking.lib'

// Types
import type { RankingWeek } from '../types/ranking.types'

/*
  Regras da tela do Ranking (regras de Ranking, §5): o pódio, a taxa e a
  semana escolhida.
*/

/** Até que posição o troféu aparece (§5.2). */
export const PODIUM_SIZE = 3

/**
 * O lugar no pódio (§5.2): 1, 2 ou 3; fora do pódio, nulo.
 *
 * @param position - A posição.
 * @returns O lugar no pódio.
 */
export function podiumOf(position: number): 1 | 2 | 3 | null {
  return position >= 1 && position <= PODIUM_SIZE ? (position as 1 | 2 | 3) : null
}

/**
 * A taxa de acerto em porcentagem inteira (§3.2).
 *
 * @param score - Acertos e respostas.
 * @returns De 0 a 100, ou nulo sem resposta.
 */
export function rankingPercent(score: { correct: number; answered: number }): number | null {
  return score.answered > 0 ? Math.round(accuracyOf(score) * 100) : null
}

/**
 * A semana escolhida para o endereço (§6): a em andamento fica fora dele.
 *
 * @param weeks - As semanas da lista, da mais recente à mais antiga.
 * @param start - A semana escolhida.
 * @returns A semana para o endereço, ou nada.
 */
export function weekForSearch(weeks: readonly RankingWeek[], start: string): string | undefined {
  return weeks[0]?.start === start ? undefined : start
}
