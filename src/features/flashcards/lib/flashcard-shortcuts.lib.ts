// Lib
import { FLASHCARD_GRADES } from '#/shared/lib/flashcard-review.lib'

// Types
import type { QuestionShortcut } from '#/shared/components/question-view'

/*
  Os atalhos da sessão de flashcards (regras de Flashcards, §5.7): espaço ou
  Enter vira; com o verso à vista, `1` a `4` são Errei, Difícil, Bom e Fácil.
  Saem no formato dos atalhos de Questões, para valerem as mesmas exceções
  (campo de texto, janela aberta, Enter e espaço num botão). O índice do
  `select` é a posição do botão em `FLASHCARD_GRADES`.
*/

/** O que o leitor precisa saber da tecla. */
type FlashcardKey = Pick<KeyboardEvent, 'code' | 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>

/** `1` a `4`, na fileira ou no teclado numérico. */
const GRADE_KEY = /^(?:Digit|Numpad)([1-4])$/

/**
 * O atalho de uma tecla na sessão.
 *
 * @param event - A tecla.
 * @returns Virar (`enter`), responder (`select` com o índice do botão) ou `null`.
 */
export function readFlashcardShortcut(event: FlashcardKey): QuestionShortcut | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null
  // O espaço sai como `enter`: num botão em foco, o próprio botão responde.
  if (event.key === 'Enter' || event.code === 'Space') return { kind: 'enter' }
  const grade = GRADE_KEY.exec(event.code)
  if (grade) return { kind: 'select', index: Number(grade[1]) - 1 }
  return null
}

/**
 * O botão de um atalho `select` (§5.7).
 *
 * @param index - O índice lido da tecla.
 * @returns O botão, ou `null` fora da lista.
 */
export function gradeOfShortcut(index: number) {
  return FLASHCARD_GRADES[index] ?? null
}
