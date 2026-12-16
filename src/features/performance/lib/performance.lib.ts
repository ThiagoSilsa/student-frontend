// Lib
import { questionsShortcutSearch } from '#/shared/lib/questions-shortcut.lib'

// Constants
import { ACCURACY_BANDS } from '../constants/performance.constants'

// Types
import type { QuestionsShortcutScope } from '#/shared/types/questions-shortcut.types'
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

/** Onde os atalhos de uma linha levam (§4.10 e §4.21). */
export type SubjectLinks = {
  /**
   * O filtro de Questões, em listas (regras de Questões, §3.11), com
   * `scope: 'all'` quando a linha abre "Todas as questões" (§4.21).
   */
  questions: { disciplineIds: string[]; scope?: 'all' } | { topicIds: string[]; scope?: 'all' }
  /** O endereço do Aprendizado; nulo quando o curso não tem conteúdo da linha. */
  learn: { open: string[] } | { topicId: string } | null
}

/**
 * Os atalhos de uma linha (§4.10): "Resolver questões" pela disciplina ou pelo
 * assunto, no escopo que o servidor mandou (em "Todas as questões" dentro de
 * "Fora do edital", §4.21); "Estudar assunto" no assunto aberto, ou na lista
 * com a disciplina aberta, só quando o curso tem conteúdo.
 *
 * @param row - A linha, com o id, o escopo de Questões e se há conteúdo no Aprendizado.
 * @param level - Disciplina ou assunto.
 * @returns Os dois destinos.
 */
export function subjectLinks(
  row: { id: string; hasLearn: boolean; questionsScope: QuestionsShortcutScope },
  level: 'discipline' | 'topic',
): SubjectLinks {
  if (level === 'discipline') {
    return {
      questions: questionsShortcutSearch({ disciplineIds: [row.id] }, row.questionsScope),
      learn: row.hasLearn ? { open: [row.id] } : null,
    }
  }
  return {
    questions: questionsShortcutSearch({ topicIds: [row.id] }, row.questionsScope),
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
  /** A fatia dos erros, o que falta da taxa até 100 (§4.14); nula sem resposta. */
  wrongPercent: number | null
} {
  const percent = accuracyPercent(totals.correct, totals.answered)
  return {
    correct: totals.correct,
    wrong: Math.max(0, totals.answered - totals.correct),
    percent,
    wrongPercent: percent === null ? null : 100 - percent,
  }
}

/** A fatia lida no centro da rosca (§4.14), com o limite quando o arredondamento engana. */
export type DonutShare = { value: number; bound: 'below' | 'above' | null }

/**
 * A fatia de uma parte da rosca, como o centro a escreve (§4.14): a fatia
 * arredondada de `donutParts`, mas a parte com resposta nunca aparece com 0%
 * ("menos de 1%"), e a que não tem todas nunca aparece com 100% ("mais de
 * 99%"). Ex.: 1 erro em 1000 respostas.
 *
 * @param rounded - A fatia arredondada da parte (`percent` ou `wrongPercent`).
 * @param count - As respostas da parte.
 * @param answered - Todas as respostas do período.
 * @returns A fatia e o limite, ou nula sem resposta.
 */
export function donutShare(
  rounded: number | null,
  count: number,
  answered: number,
): DonutShare | null {
  if (rounded === null || answered === 0) return null
  if (count > 0 && rounded === 0) return { value: 1, bound: 'below' }
  if (count < answered && rounded === 100) return { value: 99, bound: 'above' }
  return { value: rounded, bound: null }
}

/** Uma barra do gráfico por disciplina (§4.4 e §4.16): a taxa em verde sobre o trilho. */
export type AccuracyBarParts = {
  /** A taxa de acerto, de 0 a 100; 0 sem resposta (o trilho fica vazio). */
  percent: number
  /** A taxa, ou nula sem resposta (o rótulo direto vira "—"). */
  accuracy: number | null
}

/**
 * A barra de uma linha (§4.4 e §4.16; D61): só a taxa, sobre o trilho de 0%
 * a 100%; sem resposta, o trilho vazio e o traço, para não parecer 0%.
 *
 * @param row - Acertos e respostas da linha.
 * @returns A taxa da barra e a taxa para o rótulo.
 */
export function accuracyBarParts(row: { correct: number; answered: number }): AccuracyBarParts {
  const accuracy = accuracyPercent(row.correct, row.answered)
  return { percent: accuracy ?? 0, accuracy }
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
