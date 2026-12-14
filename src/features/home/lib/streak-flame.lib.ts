// Constants
import { MAX_FLAME_LEVEL } from '../constants/home.constants'

/** Um dos últimos 7 dias, como o card da meta mostra (regras do Início, §3.3). */
export type StreakDayView =
  | { date: string; state: 'flame'; level: number; days: number }
  | { date: string; state: 'missed' }
  | { date: string; state: 'open' }

/**
 * O tamanho do fogo de um dia: os dias seguidos até ele, de 1 a 7; depois do
 * sétimo, fica igual (§3.3).
 *
 * @param days - Os dias seguidos com resposta até o dia.
 * @returns O nível, de 0 (sem fogo) a 7.
 */
export function flameLevel(days: number): number {
  return Math.min(Math.max(0, Math.floor(days)), MAX_FLAME_LEVEL)
}

/**
 * Como cada um dos últimos 7 dias aparece (§3.3): com fogo quando teve
 * resposta, sem fogo quando não teve, e em aberto quando é hoje e ainda não
 * teve resposta.
 *
 * @param lastDays - Os dias, do mais antigo a hoje, com os dias seguidos até cada um.
 * @param today - Hoje em Brasília.
 * @returns Os dias, na mesma ordem.
 */
export function streakDays(
  lastDays: readonly { date: string; days: number }[],
  today: string,
): StreakDayView[] {
  return lastDays.map(({ date, days }) => {
    if (days > 0) return { date, state: 'flame', level: flameLevel(days), days }
    return date === today ? { date, state: 'open' } : { date, state: 'missed' }
  })
}
