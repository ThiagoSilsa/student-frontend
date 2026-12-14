import { describe, expect, it } from 'vitest'

import { readFlashcardShortcut } from './flashcard-shortcuts.lib'

const key = (code: string, value = '', modifiers: Partial<Record<string, boolean>> = {}) => ({
  code,
  key: value,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...modifiers,
})

describe('readFlashcardShortcut (regras de Flashcards, §5.4)', () => {
  it('espaço e Enter viram', () => {
    expect(readFlashcardShortcut(key('Space', ' '))).toEqual({ kind: 'enter' })
    expect(readFlashcardShortcut(key('Enter', 'Enter'))).toEqual({ kind: 'enter' })
    expect(readFlashcardShortcut(key('NumpadEnter', 'Enter'))).toEqual({ kind: 'enter' })
  })

  it('1 e ← são "não sabia"; 2 e → são "sabia"', () => {
    for (const code of ['Digit1', 'Numpad1', 'ArrowLeft']) {
      expect(readFlashcardShortcut(key(code))).toEqual({ kind: 'select', index: 0 })
    }
    for (const code of ['Digit2', 'Numpad2', 'ArrowRight']) {
      expect(readFlashcardShortcut(key(code))).toEqual({ kind: 'select', index: 1 })
    }
  })

  it('outras teclas e teclas com Ctrl, Alt ou Meta não são atalho', () => {
    expect(readFlashcardShortcut(key('KeyA', 'a'))).toBeNull()
    expect(readFlashcardShortcut(key('Digit3', '3'))).toBeNull()
    expect(readFlashcardShortcut(key('Digit1', '1', { ctrlKey: true }))).toBeNull()
    expect(readFlashcardShortcut(key('Space', ' ', { altKey: true }))).toBeNull()
  })
})
