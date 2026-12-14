/**
 * Semana de estudo no horário de Brasília.
 *
 * O caderno de erros semanal e o ranking fecham no domingo, às 23h59 de
 * Brasília, para todos os alunos, estejam onde estiverem (PRODUTO, §7; regras
 * de cursos e recorte, §7.3). Por isso a semana não usa o fuso do navegador:
 * usa o deslocamento fixo de Brasília, que não tem horário de verão desde 2019.
 *
 * A semana vai de segunda a domingo e é identificada pela data civil da
 * segunda-feira (`AAAA-MM-DD`).
 */

/** Deslocamento de Brasília em relação ao UTC, em milissegundos (UTC−3). */
const BRASILIA_OFFSET_MS = -3 * 60 * 60 * 1000

/** Um dia em milissegundos. */
const DAY_MS = 24 * 60 * 60 * 1000

/**
 * O instante "deslocado": as partes UTC dele são as partes de Brasília.
 *
 * @param instant - Instante real.
 * @returns Data cujas partes UTC são a hora de Brasília.
 */
function shifted(instant: Date): Date {
  return new Date(instant.getTime() + BRASILIA_OFFSET_MS)
}

/**
 * A data civil de Brasília de um instante.
 *
 * @param instant - Instante real.
 * @returns Data `AAAA-MM-DD` em Brasília.
 */
export function brasiliaCivilDate(instant: Date): string {
  return shifted(instant).toISOString().slice(0, 10)
}

/**
 * O início da semana (segunda-feira, 0h de Brasília) que contém o instante.
 *
 * @param instant - Instante real.
 * @returns O instante real do início da semana.
 */
export function brasiliaWeekStart(instant: Date): Date {
  const local = shifted(instant)
  const daysSinceMonday = (local.getUTCDay() + 6) % 7
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate())
  return new Date(midnight - daysSinceMonday * DAY_MS - BRASILIA_OFFSET_MS)
}

/**
 * A chave da semana: a data civil da segunda-feira.
 *
 * @param instant - Instante real.
 * @returns `AAAA-MM-DD` da segunda-feira da semana, em Brasília.
 */
export function brasiliaWeekKey(instant: Date): string {
  return brasiliaCivilDate(brasiliaWeekStart(instant))
}

/**
 * Um instante a partir de uma data civil e de uma hora de Brasília.
 *
 * @param civilDate - Data `AAAA-MM-DD`.
 * @param minutesOfDay - Minutos desde a meia-noite de Brasília.
 * @returns O instante real.
 */
export function brasiliaInstant(civilDate: string, minutesOfDay: number): Date {
  const [year, month, day] = civilDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day) + minutesOfDay * 60_000 - BRASILIA_OFFSET_MS)
}

/**
 * A data civil `days` dias depois (ou antes, com valor negativo).
 *
 * @param civilDate - Data `AAAA-MM-DD`.
 * @param days - Dias a somar.
 * @returns Nova data civil.
 */
export function addCivilDays(civilDate: string, days: number): string {
  const [year, month, day] = civilDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day) + days * DAY_MS).toISOString().slice(0, 10)
}

/**
 * Quantos dias civis vão de uma data a outra.
 *
 * @param from - Data `AAAA-MM-DD` de partida.
 * @param to - Data `AAAA-MM-DD` de chegada.
 * @returns A diferença em dias; negativa quando `to` vem antes.
 */
export function civilDaysBetween(from: string, to: string): number {
  const toUtc = (value: string) => {
    const [year, month, day] = value.split('-').map(Number)
    return Date.UTC(year, month - 1, day)
  }
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS)
}

/**
 * A hora de Brasília de um instante, de 0 a 23.
 *
 * @param instant - Instante real.
 * @returns A hora em Brasília.
 */
export function brasiliaHour(instant: Date): number {
  return shifted(instant).getUTCHours()
}
