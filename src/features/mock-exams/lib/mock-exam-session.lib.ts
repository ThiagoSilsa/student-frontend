// Constants
import { TIMER_WARNING_MINUTES } from '../constants/mock-exams.constants'

// Types
import type { AlternativeAppearance } from '#/shared/components/question-view'

/*
  A prova (regras de Simulados, §4): marcar, cortar, contar e o cronômetro.
*/

/** A marcação de cada questão, pelo id; ausente é em branco. */
export type ChoiceMap = Readonly<Record<string, number | null>>

/**
 * Marcar (§4.2): clicar marca; clicar de novo desmarca; outra troca.
 *
 * @param current - A marcação atual da questão.
 * @param index - A alternativa clicada.
 * @returns A marcação nova.
 */
export function toggleChoice(current: number | null, index: number): number | null {
  return current === index ? null : index
}

/**
 * Cortar (§4.2): liga e desliga o corte da alternativa.
 *
 * @param cut - As cortadas.
 * @param index - A alternativa.
 * @returns As cortadas, em ordem.
 */
export function toggleCut(cut: readonly number[], index: number): number[] {
  return cut.includes(index)
    ? cut.filter((item) => item !== index)
    : [...cut, index].sort((a, b) => a - b)
}

/**
 * Como a alternativa aparece na prova: marcada, cortada ou livre. Nada de
 * certo ou errado antes da entrega.
 *
 * @param index - A alternativa.
 * @param choice - A marcada.
 * @param cut - As cortadas.
 * @returns A aparência.
 */
export function examAppearance(
  index: number,
  choice: number | null,
  cut: readonly number[],
): AlternativeAppearance {
  if (choice === index) return 'selected'
  return cut.includes(index) ? 'cut' : 'idle'
}

/**
 * Quantas estão marcadas (§4.3).
 *
 * @param questionIds - As questões da prova.
 * @param choices - A marcação.
 * @returns O número de marcadas.
 */
export function countMarked(questionIds: readonly string[], choices: ChoiceMap): number {
  return questionIds.filter((id) => (choices[id] ?? null) !== null).length
}

/**
 * O tempo que falta (§4.5), nunca negativo.
 *
 * @param expiresAt - O prazo.
 * @param now - O instante.
 * @returns Os milissegundos que faltam.
 */
export function remainingMs(expiresAt: string, now: number): number {
  return Math.max(0, Date.parse(expiresAt) - now)
}

/**
 * O cronômetro: `H:MM:SS` com hora, `MM:SS` sem.
 *
 * @param ms - O tempo.
 * @returns O texto.
 */
export function formatCountdown(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mmss = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  return hours > 0 ? `${hours}:${mmss}` : mmss
}

/**
 * Se o cronômetro fica em destaque: nos últimos 10 minutos (§4.5).
 *
 * @param ms - O tempo que falta.
 * @returns Se está no fim.
 */
export function isRunningOut(ms: number): boolean {
  return ms <= TIMER_WARNING_MINUTES * 60_000
}
