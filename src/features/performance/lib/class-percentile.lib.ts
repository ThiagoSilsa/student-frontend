// Constants
import { ACCURACY_BANDS, PERCENTILE_MIN_CLASSMATES } from '../constants/performance.constants'

// Types
import type { RateLine } from '../types/performance.types'

/*
  A posição na turma (regras de Desempenho, §4.9; ADR 0002, adendo do
  percentil). Função pura, a especificação da conta no `student-backend`.
*/

/** Os números que a conta lê de cada um: respostas e acertos na linha, no período. */
export type PercentileLine = Pick<RateLine, 'answered' | 'correct'>

/** O percentil e quantos colegas entraram na conta. */
export type ClassPercentile = { percentile: number | null; classmates: number }

/**
 * Compara duas taxas sem dividir: negativo se `a` é menor, zero se igual.
 *
 * @param a - Uma linha com resposta.
 * @param b - Outra linha com resposta.
 * @returns O sinal da diferença entre as taxas.
 */
function compareRates(a: PercentileLine, b: PercentileLine): number {
  return a.correct * b.answered - b.correct * a.answered
}

/**
 * "Melhor que N% da turma" (§4.9): entre os colegas com 10 respostas ou mais
 * na linha, a porcentagem dos de taxa menor que a do aluno, com os de taxa
 * igual contando metade, arredondada. Nulo quando o aluno tem menos de 10
 * respostas, ou quando menos de 5 colegas têm 10 ou mais.
 *
 * @param mine - Os números do aluno.
 * @param classmates - Os números de cada colega (sem o aluno), na mesma linha e período.
 * @returns O percentil, ou nulo, e quantos colegas entraram na conta.
 */
export function classPercentile(
  mine: PercentileLine,
  classmates: readonly PercentileLine[],
): ClassPercentile {
  const compared = classmates.filter((line) => line.answered >= ACCURACY_BANDS.minAnswers)
  if (mine.answered < ACCURACY_BANDS.minAnswers || compared.length < PERCENTILE_MIN_CLASSMATES) {
    return { percentile: null, classmates: compared.length }
  }
  let below = 0
  let equal = 0
  for (const line of compared) {
    const difference = compareRates(line, mine)
    if (difference < 0) below += 1
    else if (difference === 0) equal += 1
  }
  return {
    percentile: Math.round(((below + equal / 2) / compared.length) * 100),
    classmates: compared.length,
  }
}
