/*
  Como cada botão diz quando o card volta (regras de Flashcards, §5.6): até
  29 dias, em dias; de 30 a 364, em meses arredondados; com 365, em anos.
*/

/** Dias num mês, para mostrar o intervalo (§5.6). */
const DAYS_PER_MONTH = 30

/** Dias num ano, para mostrar o intervalo (§5.6). */
const DAYS_PER_YEAR = 365

/** O intervalo na unidade de mostrar. */
export type IntervalLabel = { unit: 'day' | 'month' | 'year'; count: number }

/**
 * A unidade e o número com que o intervalo aparece no botão (§5.6).
 *
 * @param days - O intervalo, em dias (ao menos 1).
 * @returns A unidade e o número, ao menos 1.
 */
export function intervalLabel(days: number): IntervalLabel {
  const whole = Math.max(1, Math.round(days))
  if (whole >= DAYS_PER_YEAR) return { unit: 'year', count: Math.round(whole / DAYS_PER_YEAR) }
  if (whole >= DAYS_PER_MONTH) {
    return { unit: 'month', count: Math.max(1, Math.round(whole / DAYS_PER_MONTH)) }
  }
  return { unit: 'day', count: whole }
}
