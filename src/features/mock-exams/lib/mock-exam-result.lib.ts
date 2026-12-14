// Types
import type { AlternativeAppearance } from '#/shared/components/question-view'
import type { AttemptQuestion, AttemptSummary } from '../types/mock-exams.types'

/*
  O resultado e a revisão (regras de Simulados, §7 e §8).
*/

/** Como a questão ficou: certa, errada ou em branco (§7.2). */
export type ReviewStatus = 'correct' | 'wrong' | 'blank'

/**
 * Como a questão ficou.
 *
 * @param question - A questão entregue, com a correção.
 * @returns Certa, errada ou em branco.
 */
export function reviewStatus(question: AttemptQuestion): ReviewStatus {
  if (question.choiceIndex === null) return 'blank'
  return question.choiceIndex === question.correction?.correctIndex ? 'correct' : 'wrong'
}

/**
 * Como a alternativa aparece na revisão: a certa em verde, a marcada errada em
 * vermelho.
 *
 * @param index - A alternativa.
 * @param question - A questão entregue.
 * @returns A aparência.
 */
export function reviewAppearance(index: number, question: AttemptQuestion): AlternativeAppearance {
  if (index === question.correction?.correctIndex) return 'correct'
  return index === question.choiceIndex ? 'wrong' : 'idle'
}

/** Horas, minutos e segundos de uma duração. */
export type DurationParts = { hours: number; minutes: number; seconds: number }

/**
 * Uma duração em partes, arredondada ao segundo.
 *
 * @param ms - A duração.
 * @returns As partes.
 */
export function splitDuration(ms: number): DurationParts {
  const total = Math.round(Math.max(0, ms) / 1000)
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/**
 * O tempo gasto e as médias por questão (§7.1): a do aluno e a que a prova
 * permite (duração ÷ questões).
 *
 * @param input - Começo, entrega, duração e número de questões.
 * @returns Os tempos, em milissegundos.
 */
export function timeStats(input: {
  startedAt: string
  finishedAt: string
  durationMinutes: number
  questionCount: number
}): { spentMs: number; averageMs: number; allowedAverageMs: number } {
  const spentMs = Math.max(0, Date.parse(input.finishedAt) - Date.parse(input.startedAt))
  return {
    spentMs,
    averageMs: spentMs / input.questionCount,
    allowedAverageMs: (input.durationMinutes * 60_000) / input.questionCount,
  }
}

/**
 * A porcentagem de pontos, inteira.
 *
 * @param points - Os pontos.
 * @param maxPoints - O máximo.
 * @returns A porcentagem.
 */
export function percentOf(points: number, maxPoints: number): number {
  return maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0
}

/**
 * A posição da revisão, dentro da prova; fora dela, nenhuma.
 *
 * @param review - A posição pedida na URL.
 * @param count - O número de questões.
 * @returns A posição, de 1 a `count`, ou `null`.
 */
export function clampReview(review: number | undefined, count: number): number | null {
  if (review === undefined || count === 0) return null
  return Math.min(Math.max(1, review), count)
}

/**
 * Um número em pt ou en, sem casas inúteis (40 ou 37,5).
 *
 * @param value - O número.
 * @param locale - O idioma.
 * @returns O texto.
 */
export function formatPoints(value: number, locale: string): string {
  return value.toLocaleString(locale, { maximumFractionDigits: 1 })
}

/**
 * A tentativa mais recente.
 *
 * @param attempts - As tentativas, da mais recente à mais antiga.
 * @returns A primeira, ou `null`.
 */
export function latestAttempt(attempts: readonly AttemptSummary[]): AttemptSummary | null {
  return attempts[0] ?? null
}
