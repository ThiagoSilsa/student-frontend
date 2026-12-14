// Lib
import { civilDaysBetween } from '#/shared/lib/brasilia-week.lib'

/** A parte do dia da saudação (regras do Início, §2.1). */
export type GreetingPeriod = 'morning' | 'afternoon' | 'evening'

/**
 * A saudação pela hora de Brasília: bom dia das 5h às 11h59, boa tarde das
 * 12h às 17h59, boa noite no resto (§2.1).
 *
 * @param hour - A hora de Brasília, de 0 a 23.
 * @returns A parte do dia.
 */
export function greetingPeriod(hour: number): GreetingPeriod {
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  return 'evening'
}

/**
 * O primeiro nome, para a saudação.
 *
 * @param name - O nome do aluno.
 * @returns A primeira palavra do nome.
 */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? ''
}

/** A contagem até a prova (§2.2). */
export type ExamCountdown = { kind: 'days'; days: number } | { kind: 'today' } | null

/**
 * Quantos dias faltam para a prova (§2.2): nada sem data ou depois dela.
 *
 * @param examDate - A data da prova, ou `null`.
 * @param today - Hoje em Brasília.
 * @returns Os dias, "hoje" ou nada.
 */
export function examCountdown(examDate: string | null, today: string): ExamCountdown {
  if (!examDate) return null
  const days = civilDaysBetween(today, examDate)
  if (days < 0) return null
  return days === 0 ? { kind: 'today' } : { kind: 'days', days }
}

/**
 * O progresso da meta do dia, em porcentagem, até 100 (§3.1).
 *
 * @param answered - Questões respondidas hoje.
 * @param target - A meta.
 * @returns De 0 a 100.
 */
export function goalProgress(answered: number, target: number): number {
  if (target <= 0) return 100
  return Math.min(100, Math.round((answered / target) * 100))
}
