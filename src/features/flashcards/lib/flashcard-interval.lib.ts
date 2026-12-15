// Types
import type { FlashcardInterval } from '../types/flashcards.types'

/*
  Como cada botão diz quando o card volta (regras de Flashcards, §5.6 e
  §5.10): em minutos, quando o card volta em minutos; senão, até 29 dias, em
  dias; de 30 a 364, em meses arredondados; com 365, em anos.
*/

/** Dias num mês, para mostrar o intervalo (§5.6). */
const DAYS_PER_MONTH = 30

/** Dias num ano, para mostrar o intervalo (§5.6). */
const DAYS_PER_YEAR = 365

/** O intervalo na unidade de mostrar. */
export type IntervalLabel = { unit: 'minute' | 'day' | 'month' | 'year'; count: number }

/**
 * A unidade e o número com que o intervalo aparece no botão (§5.6 e §5.10).
 *
 * @param interval - O intervalo, em minutos ou em dias.
 * @returns A unidade e o número, ao menos 1.
 */
export function intervalLabel(interval: FlashcardInterval): IntervalLabel {
  const whole = Math.max(1, Math.round(interval.value))
  if (interval.unit === 'minutes') return { unit: 'minute', count: whole }
  if (whole >= DAYS_PER_YEAR) return { unit: 'year', count: Math.round(whole / DAYS_PER_YEAR) }
  if (whole >= DAYS_PER_MONTH) {
    return { unit: 'month', count: Math.max(1, Math.round(whole / DAYS_PER_MONTH)) }
  }
  return { unit: 'day', count: whole }
}
