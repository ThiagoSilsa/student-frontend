// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaInstant } from '#/shared/lib/brasilia-week.lib'
import { refetchDelayUntilReturn } from '#/shared/lib/flashcard-return.lib'

// Constants
import { DAY_ROLLOVER_SLACK_MS } from '../constants/home.constants'

/**
 * Quanto falta para a próxima meia-noite de Brasília, mais uma folga, para o
 * Início pedir os números do dia novo com a página aberta (regras do Início,
 * §9.3).
 *
 * @param nowMs - O instante atual, em milissegundos.
 * @returns Os milissegundos até a virada do dia, mais a folga.
 */
export function delayUntilNextBrasiliaDay(nowMs: number): number {
  const tomorrow = addCivilDays(brasiliaCivilDate(new Date(nowMs)), 1)
  return brasiliaInstant(tomorrow, 0).getTime() - nowMs + DAY_ROLLOVER_SLACK_MS
}

/**
 * Quando o Início pede os números de novo: na virada do dia de Brasília (§9.3)
 * ou, antes dela, quando o próximo card de flashcard volta (§5.3).
 *
 * @param nextReturnAt - Quando o próximo card volta, em ISO, ou `null`.
 * @param nowMs - O instante atual, em milissegundos.
 * @returns Os milissegundos até o próximo pedido.
 */
export function homeRefetchDelay(nextReturnAt: string | null, nowMs: number): number {
  const untilReturn = refetchDelayUntilReturn(nextReturnAt, nowMs)
  const untilMidnight = delayUntilNextBrasiliaDay(nowMs)
  return untilReturn === false ? untilMidnight : Math.min(untilReturn, untilMidnight)
}
