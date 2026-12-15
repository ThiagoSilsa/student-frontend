/*
  O card que volta em minutos, na tela (regras de Flashcards, §4.7 e §5.9;
  regras do Início, §5.3). Fica em `shared` porque Flashcards e o Início
  mostram a hora da volta e se atualizam quando ela chega, sem que um importe
  o outro.
*/

/** Folga depois da volta, para a consulta não chegar um pouco antes. */
const RETURN_REFETCH_SLACK_MS = 1_000

/**
 * A hora em que o card volta, no fuso e no idioma de quem lê.
 *
 * @param instant - O instante, em ISO.
 * @param locale - O idioma da tela.
 * @returns A hora e os minutos (ex.: `14:15`).
 */
export function formatReturnTime(instant: string, locale: string): string {
  return new Date(instant).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

/**
 * Daqui a quanto tempo a tela pede o lote de novo, para o card que volta
 * entrar no número sem recarregar (§4.7).
 *
 * @param nextReturnAt - Quando o próximo card volta, em ISO, ou `null`.
 * @param nowMs - O instante atual, em milissegundos.
 * @returns Os milissegundos até a volta, mais a folga; `false` sem card voltando.
 */
export function refetchDelayUntilReturn(
  nextReturnAt: string | null,
  nowMs: number,
): number | false {
  if (nextReturnAt === null) return false
  const at = Date.parse(nextReturnAt)
  if (Number.isNaN(at)) return false
  return Math.max(0, at - nowMs) + RETURN_REFETCH_SLACK_MS
}
