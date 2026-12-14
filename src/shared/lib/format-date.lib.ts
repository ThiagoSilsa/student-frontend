/**
 * Formatação de data e hora para leitura humana.
 *
 * Mora em `shared` porque duas telas de e-mail já precisavam da mesma regra —
 * o agendamento de campanha e o histórico de disparos — e a segunda cópia
 * divergiria da primeira no dia em que uma fosse ajustada.
 */

// Shared lib
import { formatCivilDate } from './civil-date.lib'

/**
 * Data e hora sem os segundos.
 *
 * `toLocaleString()` cru os inclui, e nenhuma das datas que o CRM mostra tem
 * precisão de segundo que importe a quem lê: agendamento é enfileirado no
 * minuto, e envio é registrado quando o provedor responde. Mostrar `:07`
 * sugere uma exatidão que o sistema não promete.
 *
 * @param value - Data ISO, ou `Date`.
 * @param locale - Idioma da tela; sem ele, português (regras de acesso e contas, §7.3).
 * @returns Ex.: `01/08/2026, 14:30`.
 */
export function formatDateTime(value: string | Date, locale = 'pt-BR'): string {
  const date = typeof value === 'string' ? new Date(value) : value

  return date.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * O dia e o horário de um instante, separados, com o dia no formato pedido.
 *
 * @param value - Instante ISO.
 * @param locale - Idioma da tela.
 * @param dayFormat - Como o dia aparece.
 * @returns O dia e o horário, sem os segundos.
 */
function splitInstant(
  value: string,
  locale: string,
  dayFormat: Intl.DateTimeFormatOptions,
): { day: string; time: string } {
  const date = new Date(value)
  return {
    day: date.toLocaleDateString(locale, dayFormat),
    time: date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
  }
}

/**
 * Dia/mês e horário de um instante, para frases como "em {{day}} às {{time}}".
 *
 * Mora aqui porque a página Tarefas e a ficha do lead escrevem a mesma frase
 * sobre a presença (marcada e desfeita).
 *
 * @param value - Instante ISO.
 * @param locale - Idioma da tela.
 * @returns Ex.: `{ day: '10/11', time: '09:12' }` em português.
 */
export function splitDayMonthAndTime(value: string, locale: string): { day: string; time: string } {
  return splitInstant(value, locale, { day: '2-digit', month: '2-digit' })
}

/**
 * Dia, mês e ano, e o horário de um instante, para frases como "em {{date}},
 * às {{time}}". É o que o lead enviado para outra empresa e o diálogo da
 * reatribuição escrevem, porque a data pode ser de outro ano.
 *
 * @param value - Instante ISO.
 * @param locale - Idioma da tela.
 * @returns Ex.: `{ date: '18/11/2026', time: '15:42' }` em português.
 */
export function splitDateAndTime(value: string, locale: string): { date: string; time: string } {
  const { day, time } = splitInstant(value, locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  return { date: day, time }
}

/**
 * Dia/mês de uma data civil, sem fuso.
 *
 * @param value - Data `AAAA-MM-DD`.
 * @param locale - Idioma da tela.
 * @returns Ex.: `01/11` em português; o próprio texto se não for uma data.
 */
export function formatCivilDayMonth(value: string, locale: string): string {
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return value
  return new Date(year, month - 1, day).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
  })
}

/**
 * Um instante (ou uma data civil) como dia, `DD/MM/AAAA` em português, no fuso
 * e no idioma de quem lê.
 *
 * Mora aqui porque a ficha do lead, o selo da leitura do inbox, a lista das
 * revogações da análise por IA e a prévia do relatório de acesso escrevem a
 * mesma data, e eram três cópias da mesma chamada.
 *
 * @param value - Instante ISO ou data `AAAA-MM-DD`; nulo quando não há data.
 * @param locale - Idioma da tela.
 * @returns Ex.: `07/11/2026` em português; `null` sem data; o próprio texto se
 *   não for uma data.
 */
export function formatDayMonthYear(value: string, locale: string): string
export function formatDayMonthYear(value: string | null | undefined, locale: string): string | null
export function formatDayMonthYear(
  value: string | null | undefined,
  locale: string,
): string | null {
  if (value === null || value === undefined) return null

  return formatCivilDate(value, locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
}
