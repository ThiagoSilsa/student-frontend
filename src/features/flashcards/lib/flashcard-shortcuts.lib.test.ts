import { describe, expect, it } from 'vitest'

import { gradeOfShortcut, readFlashcardShortcut } from './flashcard-shortcuts.lib'

const key = (code: string, value = '', modifiers: Partial<Record<string, boolean>> = {}) => ({
  code,
  key: value,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...modifiers,
})

describe('readFlashcardShortcut (regras de Flashcards, §5.7)', () => {
  it('espaço e Enter viram', () => {
    expect(readFlashcardShortcut(key('Space', ' '))).toEqual({ kind: 'enter' })
    expect(readFlashcardShortcut(key('Enter', 'Enter'))).toEqual({ kind: 'enter' })
    expect(readFlashcardShortcut(key('NumpadEnter', 'Enter'))).toEqual({ kind: 'enter' })
  })

  it('1 a 4, na fileira e no teclado numérico, são Errei, Difícil, Bom e Fácil', () => {
    const grades = ['again', 'hard', 'good', 'easy']
    for (let digit = 1; digit <= 4; digit += 1) {
      for (const code of [`Digit${digit}`, `Numpad${digit}`]) {
        const shortcut = readFlashcardShortcut(key(code))
        expect(shortcut).toEqual({ kind: 'select', index: digit - 1 })
        expect(shortcut?.kind === 'select' && gradeOfShortcut(shortcut.index)).toBe(
          grades[digit - 1],
        )
      }
    }
  })

  it('as setas, o 5, outras teclas e teclas com Ctrl, Alt ou Meta não são atalho', () => {
    expect(readFlashcardShortcut(key('ArrowLeft', 'ArrowLeft'))).toBeNull()
    expect(readFlashcardShortcut(key('ArrowRight', 'ArrowRight'))).toBeNull()
    expect(readFlashcardShortcut(key('Digit5', '5'))).toBeNull()
    expect(readFlashcardShortcut(key('KeyA', 'a'))).toBeNull()
    expect(readFlashcardShortcut(key('Digit1', '1', { ctrlKey: true }))).toBeNull()
    expect(readFlashcardShortcut(key('Space', ' ', { altKey: true }))).toBeNull()
  })

  it('índice fora da lista não é botão', () => {
    expect(gradeOfShortcut(4)).toBeNull()
    expect(gradeOfShortcut(-1)).toBeNull()
  })
})
