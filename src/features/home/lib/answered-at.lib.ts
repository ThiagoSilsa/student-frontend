// Lib
import { brasiliaCivilDate, civilDaysBetween } from '#/shared/lib/brasilia-week.lib'

/** Quando foi a última resposta, como o card de continuar a mostra (regras do Início, §4). */
export type AnsweredAtLabel =
  | { kind: 'today'; time: string }
  | { kind: 'yesterday'; time: string }
  | { kind: 'days-ago'; days: number }

/**
 * A hora de Brasília de um instante, `HH:MM`.
 *
 * @param instant - Instante ISO.
 * @param locale - Idioma da tela.
 * @returns A hora.
 */
function brasiliaTime(instant: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(instant))
}

/**
 * Hoje com a hora, ontem com a hora, ou há quantos dias (§4).
 *
 * @param answeredAt - O instante da resposta.
 * @param today - Hoje em Brasília.
 * @param locale - Idioma da tela.
 * @returns O rótulo.
 */
export function describeAnsweredAt(
  answeredAt: string,
  today: string,
  locale: string,
): AnsweredAtLabel {
  const days = civilDaysBetween(brasiliaCivilDate(new Date(answeredAt)), today)
  if (days <= 0) return { kind: 'today', time: brasiliaTime(answeredAt, locale) }
  if (days === 1) return { kind: 'yesterday', time: brasiliaTime(answeredAt, locale) }
  return { kind: 'days-ago', days }
}
