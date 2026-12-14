// Shared components
import { readQuestionShortcut } from '#/shared/components/question-view'
import type { QuestionShortcut, ShortcutKey } from '#/shared/components/question-view'

/*
  As teclas da rodada (regras de Quiz, §5.4). Os leitores devolvem os atalhos
  no formato de Questões, para o hook compartilhado manter as exceções de
  campo de texto e de janela aberta: `select` responde, `enter` passa adiante.
*/

/** Um número de 1 a 9, na fileira ou no teclado numérico. */
const DIGIT_KEY = /^(?:Digit|Numpad)([1-9])$/

/** Uma letra. */
const LETTER_KEY = /^Key([A-Z])$/

/**
 * O leitor do quiz de classificar: a letra de cada lista ou `1` a `n`, e
 * `Enter` para seguir.
 *
 * @param keys - As chaves das listas, na ordem do quiz (como `P`, `D`, `O`).
 * @returns O leitor.
 */
export function readClassifyShortcut(
  keys: readonly string[],
): (event: ShortcutKey) => QuestionShortcut | null {
  const letters = keys.map((key) => key.toUpperCase())
  return (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return null
    if (event.key === 'Enter') return { kind: 'enter' }
    const digit = DIGIT_KEY.exec(event.code)
    if (digit) {
      const index = Number(digit[1]) - 1
      return index < letters.length ? { kind: 'select', index } : null
    }
    const letter = LETTER_KEY.exec(event.code)
    const index = letter ? letters.indexOf(letter[1]) : -1
    return index >= 0 ? { kind: 'select', index } : null
  }
}

/**
 * O leitor do quiz de escolher: o de Questões (`A` a `E`, `1` a `5`, `Enter`),
 * sem cortar e sem as setas, que a rodada não usa.
 *
 * @param event - A tecla.
 * @returns O atalho, ou `null`.
 */
export function readChoiceShortcut(event: ShortcutKey): QuestionShortcut | null {
  const shortcut = readQuestionShortcut(event)
  return shortcut && (shortcut.kind === 'select' || shortcut.kind === 'enter') ? shortcut : null
}
