// Types
import type { HomeRhythmDay } from '../types/home.types'

/*
  O card "Seu ritmo" (regras do Início, §3.4 e §3.5): as taxas de hoje e a
  semana de segunda a domingo, prontas para a tela.
*/

/** Onde o dia cai em relação a hoje (§3.5). */
export type RhythmDayState = 'past' | 'today' | 'future'

/** Um dia da semana, pronto para a barra. */
export interface RhythmDayView {
  date: string
  state: RhythmDayState
  answered: number
  correct: number
  wrong: number
  /** A altura da barra inteira, em % da maior da semana; 0 sem resposta. */
  heightPercent: number
  /** A parte dos acertos dentro da barra, em %. */
  correctPercent: number
}

/**
 * Os dias da semana para o gráfico (§3.5): o estado de cada um, os erros e a
 * altura pela escala do dia com mais respostas. O dia que ainda não chegou não
 * leva números: a tela o mostra vazio, sem "0".
 *
 * @param week - Os 7 dias, de segunda a domingo.
 * @param today - Hoje em Brasília.
 * @returns Os dias, na mesma ordem.
 */
export function rhythmDays(week: readonly HomeRhythmDay[], today: string): RhythmDayView[] {
  const scale = Math.max(0, ...week.filter((day) => day.date <= today).map((day) => day.answered))
  return week.map((day) => {
    const state: RhythmDayState =
      day.date === today ? 'today' : day.date < today ? 'past' : 'future'
    const answered = state === 'future' ? 0 : day.answered
    const correct = state === 'future' ? 0 : Math.min(day.correct, answered)
    return {
      date: day.date,
      state,
      answered,
      correct,
      wrong: answered - correct,
      heightPercent: scale === 0 ? 0 : (answered / scale) * 100,
      correctPercent: answered === 0 ? 0 : (correct / answered) * 100,
    }
  })
}

/**
 * O total da semana até hoje (§3.5).
 *
 * @param days - Os dias prontos para o gráfico.
 * @returns As respostas da semana.
 */
export function weekTotal(days: readonly RhythmDayView[]): number {
  return days.reduce((sum, day) => sum + day.answered, 0)
}

/** As taxas de hoje, em porcentagem inteira, que somam 100 (§3.4). */
export interface TodayRates {
  correctPercent: number
  wrongPercent: number
}

/**
 * As taxas de acerto e de erro de hoje (§3.4). A de erro é o que falta para
 * 100, para as duas somarem 100 depois do arredondamento.
 *
 * @param answered - Respostas de hoje.
 * @param correct - Acertos de hoje.
 * @returns As taxas, ou `null` sem resposta hoje (a tela mostra "—").
 */
export function todayRates(answered: number, correct: number): TodayRates | null {
  if (answered <= 0) return null
  const correctPercent = Math.round((Math.min(correct, answered) / answered) * 100)
  return { correctPercent, wrongPercent: 100 - correctPercent }
}

/** Para que lado a caixinha do dia se alinha à coluna (§3.7). */
export type RhythmTooltipAlign = 'start' | 'center' | 'end'

/** Quantos dias, em cada ponta da semana, alinham a caixinha pelo lado de dentro (§3.7). */
const EDGE_DAYS = 2

/**
 * O alinhamento da caixinha do dia (regras do Início, §3.7): nas pontas da
 * semana, pelo lado de dentro, para a caixinha, mais larga que a coluna,
 * ficar dentro do cartão também no celular; no meio, centrada na coluna.
 *
 * @param index - A posição do dia, de 0 (segunda) a `count - 1` (domingo).
 * @param count - Quantos dias o gráfico tem.
 * @returns `start` nos primeiros dias, `end` nos últimos e `center` no meio.
 */
export function rhythmTooltipAlign(index: number, count: number): RhythmTooltipAlign {
  if (index < EDGE_DAYS) return 'start'
  if (index >= count - EDGE_DAYS) return 'end'
  return 'center'
}
