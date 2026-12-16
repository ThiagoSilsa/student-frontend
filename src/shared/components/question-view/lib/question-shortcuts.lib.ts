/*
  Os atalhos de teclado da resolução (regras de Questões, §4.6), como no
  simulador antigo (`app.js`): letra ou número marca, com Shift corta, Enter
  responde ou passa adiante, as setas trocam de página (§4.11).
*/

/** O que um atalho pede. */
export type QuestionShortcut =
  | { kind: 'select'; index: number }
  | { kind: 'cut'; index: number }
  | { kind: 'enter' }
  | { kind: 'next' }
  | { kind: 'previous' }

/** O que o atalho precisa saber da tecla. */
export type ShortcutKey = {
  code: string
  key: string
  shiftKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
}

/** A tecla de uma alternativa: A a E, 1 a 5 na fileira ou no teclado numérico. */
const ALTERNATIVE_KEY = /^(?:Key([A-E])|Digit([1-5])|Numpad([1-5]))$/

/**
 * O atalho de uma tecla.
 *
 * @param event - A tecla, com os modificadores.
 * @returns O atalho, ou `null` quando a tecla não é atalho.
 */
export function readQuestionShortcut(event: ShortcutKey): QuestionShortcut | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null
  const alternative = ALTERNATIVE_KEY.exec(event.code)
  if (alternative) {
    const index = alternative[1]
      ? alternative[1].charCodeAt(0) - 'A'.charCodeAt(0)
      : Number(alternative[2] ?? alternative[3]) - 1
    return event.shiftKey ? { kind: 'cut', index } : { kind: 'select', index }
  }
  if (event.shiftKey) return null
  if (event.key === 'Enter') return { kind: 'enter' }
  if (event.key === 'ArrowRight') return { kind: 'next' }
  if (event.key === 'ArrowLeft') return { kind: 'previous' }
  return null
}

/** O que o atalho precisa saber do elemento em foco. */
export type ShortcutTarget = {
  tagName: string
  isContentEditable: boolean
  role: string | null
  /** Se é o botão de uma alternativa: nele, o Enter responde (§4.6). */
  isAlternative: boolean
}

/** Os elementos em que o aluno escreve ou escolhe: lá, a tecla é dele. */
const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

/** Os papéis de controle que tratam as próprias teclas, letras incluídas. */
const OWN_KEYS_ROLES = new Set(['combobox', 'listbox', 'menuitem', 'option', 'textbox'])

/** Os papéis que só tratam as setas e o Enter, como a aba. */
const OWN_ARROWS_ROLES = new Set(['tab', 'radio'])

/**
 * Se o atalho deve ficar quieto (§4.6): enquanto o aluno escreve, num controle
 * que trata as próprias teclas, e o Enter num botão (o botão já responde ao
 * Enter). A alternativa é a exceção: quem clica nela e tecla Enter quer
 * responder, e não desmarcar o que acabou de marcar.
 *
 * @param shortcut - O atalho lido.
 * @param target - O elemento em foco, ou `null`.
 * @returns Se o atalho é ignorado.
 */
export function shouldIgnoreShortcut(
  shortcut: QuestionShortcut,
  target: ShortcutTarget | null,
): boolean {
  if (!target) return false
  if (TYPING_TAGS.has(target.tagName) || target.isContentEditable) return true
  if (target.role && OWN_KEYS_ROLES.has(target.role)) return true
  const navigates =
    shortcut.kind === 'enter' || shortcut.kind === 'next' || shortcut.kind === 'previous'
  if (target.role && OWN_ARROWS_ROLES.has(target.role) && navigates) return true
  if (target.isAlternative) return false
  return shortcut.kind === 'enter' && (target.tagName === 'BUTTON' || target.tagName === 'A')
}
