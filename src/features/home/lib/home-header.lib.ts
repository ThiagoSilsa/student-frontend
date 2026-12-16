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
