// Constants
import { ACCURACY_BANDS } from '../constants/performance.constants'

// Types
import type {
  AccuracyStatus,
  EvolutionPeriod,
  Performance,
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
 * As disciplinas abertas no endereço (§4.8 e §9): as de `?open=`; sem ele, a
 * do link antigo `?disciplineId=`; sem os dois, nenhuma.
 *
 * @param search - As abertas e a disciplina do link antigo.
 * @returns As abertas, ou `undefined` quando o endereço não diz nada.
 */
export function requestedOpenIds(search: {
  open?: readonly string[]
  disciplineId?: string
}): readonly string[] | undefined {
  if (search.open !== undefined) return search.open
  return search.disciplineId ? [search.disciplineId] : undefined
}

/** Onde os atalhos de uma linha levam (§4.10). */
export type SubjectLinks = {
  /** O filtro de Questões, em listas (regras de Questões, §3.11). */
  questions: { disciplineIds: string[] } | { topicIds: string[] }
  /** O endereço do Aprendizado; nulo quando o curso não tem conteúdo da linha. */
  learn: { open: string[] } | { topicId: string } | null
}

/**
 * Os atalhos de uma linha (§4.10): "Resolver questões" pela disciplina ou pelo
 * assunto; "Estudar assunto" no assunto aberto, ou na lista com a disciplina
 * aberta, só quando o curso tem conteúdo.
 *
 * @param row - A linha, com o id e se há conteúdo no Aprendizado.
 * @param level - Disciplina ou assunto.
 * @returns Os dois destinos.
 */
export function subjectLinks(
  row: { id: string; hasLearn: boolean },
  level: 'discipline' | 'topic',
): SubjectLinks {
  if (level === 'discipline') {
    return {
      questions: { disciplineIds: [row.id] },
      learn: row.hasLearn ? { open: [row.id] } : null,
    }
  }
  return {
    questions: { topicIds: [row.id] },
    learn: row.hasLearn ? { topicId: row.id } : null,
  }
}

/**
 * Os erros do período, para a rosca (§4.7).
 *
 * @param totals - Respostas e acertos do período.
 * @returns Os acertos, os erros e a taxa (nula sem resposta).
 */
export function donutParts(totals: { answered: number; correct: number }): {
  correct: number
  wrong: number
  percent: number | null
} {
  return {
    correct: totals.correct,
    wrong: Math.max(0, totals.answered - totals.correct),
    percent: accuracyPercent(totals.correct, totals.answered),
  }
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
