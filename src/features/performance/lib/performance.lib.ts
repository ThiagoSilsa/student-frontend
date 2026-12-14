// Constants
import { ACCURACY_BANDS } from '../constants/performance.constants'

// Types
import type {
  AccuracyStatus,
  EvolutionPeriod,
  Performance,
  PerformanceDiscipline,
  PerformancePeriod,
  RateLine,
} from '../types/performance.types'

/*
  Regras da tela do Desempenho (regras de Desempenho): a taxa, a situação de
  cada linha e as vistas escolhidas no endereço.
*/

/**
 * A taxa de acerto em porcentagem inteira (§3 e §4.2).
 *
 * @param correct - Acertos.
 * @param answered - Respostas.
 * @returns De 0 a 100, ou nulo sem resposta (a tela mostra um traço).
 */
export function accuracyPercent(correct: number, answered: number): number | null {
  if (answered <= 0) return null
  return Math.round((correct / answered) * 100)
}

/**
 * A situação de uma linha (§4.3): poucas respostas não se julgam.
 *
 * @param line - Os números da linha.
 * @returns A situação.
 */
export function accuracyStatus(line: Pick<RateLine, 'correct' | 'answered'>): AccuracyStatus {
  if (line.answered < ACCURACY_BANDS.minAnswers) return 'few'
  const rate = line.correct / line.answered
  if (rate >= ACCURACY_BANDS.good) return 'good'
  if (rate >= ACCURACY_BANDS.fair) return 'fair'
  return 'attention'
}

/** Uma linha da aba "Por disciplina e assunto", disciplina ou assunto. */
export type SubjectRow = RateLine & { id: string; name: string }

/**
 * As linhas da aba (§4.1): uma por disciplina, ou os assuntos da disciplina
 * escolhida. Disciplina que não está no Desempenho volta à vista de todas.
 *
 * @param disciplines - As disciplinas.
 * @param disciplineId - A disciplina escolhida, ou nada.
 * @returns A disciplina aberta (ou nula) e as linhas.
 */
export function subjectRows(
  disciplines: readonly PerformanceDiscipline[],
  disciplineId: string | undefined,
): { discipline: PerformanceDiscipline | null; rows: SubjectRow[] } {
  const discipline = disciplines.find((item) => item.id === disciplineId) ?? null
  if (discipline) return { discipline, rows: discipline.topics }
  return { discipline: null, rows: disciplines.map(({ topics: _topics, ...line }) => line) }
}

/**
 * A série da evolução escolhida (§5.1).
 *
 * @param evolution - As duas séries.
 * @param period - Por dia ou por semana.
 * @returns Os períodos, do mais antigo ao mais recente.
 */
export function evolutionSeries(
  evolution: Performance['evolution'],
  period: EvolutionPeriod,
): PerformancePeriod[] {
  return period === 'week' ? evolution.weeks : evolution.days
}

/**
 * O período em andamento é o último da série (§5.2): hoje, ou a semana atual.
 *
 * @param series - A série.
 * @param start - O começo de um período.
 * @returns Se é o período em andamento.
 */
export function isCurrentPeriod(series: readonly PerformancePeriod[], start: string): boolean {
  return series.length > 0 && series[series.length - 1].start === start
}

/**
 * Se o aluno ainda não respondeu nada (§10).
 *
 * @param performance - O Desempenho.
 * @returns Verdadeiro sem nenhuma resposta.
 */
export function hasNoAnswers(performance: Pick<Performance, 'summary'>): boolean {
  return performance.summary.answered === 0
}
