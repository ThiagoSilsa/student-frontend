// Types
import type { QuestionShortcut } from '#/shared/components/question-view'

/*
  Os atalhos da sessão de flashcards (regras de Flashcards, §5.4): espaço ou
  Enter vira; com o verso à vista, `1` ou `←` é "não sabia" e `2` ou `→` é
  "sabia". Saem no formato dos atalhos de Questões, para valerem as mesmas
  exceções (campo de texto, janela aberta, Enter e espaço num botão).
*/

/** O índice de "não sabia" e de "sabia" no atalho `select`. */
export const FLASHCARD_ANSWER_INDEX = { missed: 0, knew: 1 } as const

/** O que o leitor precisa saber da tecla. */
type FlashcardKey = Pick<KeyboardEvent, 'code' | 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>

const MISSED_CODES = new Set(['Digit1', 'Numpad1', 'ArrowLeft'])
const KNEW_CODES = new Set(['Digit2', 'Numpad2', 'ArrowRight'])

/**
 * O atalho de uma tecla na sessão.
 *
 * @param event - A tecla.
 * @returns Virar (`enter`), responder (`select` com o índice) ou `null`.
 */
export function readFlashcardShortcut(event: FlashcardKey): QuestionShortcut | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null
  // O espaço sai como `enter`: num botão em foco, o próprio botão responde.
  if (event.key === 'Enter' || event.code === 'Space') return { kind: 'enter' }
  if (MISSED_CODES.has(event.code)) return { kind: 'select', index: FLASHCARD_ANSWER_INDEX.missed }
  if (KNEW_CODES.has(event.code)) return { kind: 'select', index: FLASHCARD_ANSWER_INDEX.knew }
  return null
}
