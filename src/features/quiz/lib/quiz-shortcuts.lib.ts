// Shared components
import { readQuestionShortcut } from '#/shared/components/question-view'
import type { QuestionShortcut, ShortcutKey } from '#/shared/components/question-view'

/*
  As teclas da rodada (regras de Quiz, §5.7), as de Questões (regras de
  Questões, §4.6). Os leitores devolvem os atalhos no formato de Questões,
  para o hook compartilhado manter as exceções de campo de texto e de janela
  aberta: `select` marca, `cut` corta, `enter` confirma ou passa adiante.
*/

/** Um número de 1 a 9, na fileira ou no teclado numérico. */
const DIGIT_KEY = /^(?:Digit|Numpad)([1-9])$/

/** Uma letra. */
const LETTER_KEY = /^Key([A-Z])$/

/**
 * O leitor do quiz de classificar: a letra de cada lista ou `1` a `n` marca,
 * com `Shift` corta, e `Enter` confirma ou segue.
 *
 * @param keys - As chaves das listas, na ordem do quiz (como `P`, `D`, `O`).
 * @returns O leitor.
 */
export function readClassifyShortcut(
  keys: readonly string[],
): (event: ShortcutKey) => QuestionShortcut | null {
  const letters = keys.map((key) => key.toUpperCase())
  const shortcut = (index: number, event: ShortcutKey): QuestionShortcut | null => {
    if (index < 0 || index >= letters.length) return null
    return event.shiftKey ? { kind: 'cut', index } : { kind: 'select', index }
  }
  return (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return null
    if (event.key === 'Enter') return event.shiftKey ? null : { kind: 'enter' }
    const digit = DIGIT_KEY.exec(event.code)
    if (digit) return shortcut(Number(digit[1]) - 1, event)
    const letter = LETTER_KEY.exec(event.code)
    return letter ? shortcut(letters.indexOf(letter[1]), event) : null
  }
}

/**
 * O leitor do quiz de escolher: o de Questões (`A` a `E` ou `1` a `5` marca,
 * com `Shift` corta, `Enter`), sem as setas, que a rodada não usa (§5.7).
 *
 * @param event - A tecla.
 * @returns O atalho, ou `null`.
 */
export function readChoiceShortcut(event: ShortcutKey): QuestionShortcut | null {
  const shortcut = readQuestionShortcut(event)
  return shortcut && shortcut.kind !== 'next' && shortcut.kind !== 'previous' ? shortcut : null
}
