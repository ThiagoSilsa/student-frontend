import { describe, expect, it } from 'vitest'

// Lib
import { readChoiceShortcut, readClassifyShortcut } from './quiz-shortcuts.lib'

// Types
import type { ShortcutKey } from '#/shared/components/question-view'

function key(code: string, extra: Partial<ShortcutKey> = {}): ShortcutKey {
  return {
    code,
    key: extra.key ?? code,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...extra,
  }
}

describe('readClassifyShortcut (regras de Quiz, §5.4)', () => {
  const read = readClassifyShortcut(['P', 'D', 'O'])

  it('a letra de cada lista responde', () => {
    expect(read(key('KeyP'))).toEqual({ kind: 'select', index: 0 })
    expect(read(key('KeyD'))).toEqual({ kind: 'select', index: 1 })
    expect(read(key('KeyO'))).toEqual({ kind: 'select', index: 2 })
    expect(read(key('KeyA'))).toBeNull()
  })

  it('1 a n responde, na fileira ou no teclado numérico; além de n, nada', () => {
    expect(read(key('Digit1'))).toEqual({ kind: 'select', index: 0 })
    expect(read(key('Numpad3'))).toEqual({ kind: 'select', index: 2 })
    expect(read(key('Digit4'))).toBeNull()
  })

  it('Enter segue; com modificador, nada', () => {
    expect(read(key('Enter', { key: 'Enter' }))).toEqual({ kind: 'enter' })
    expect(read(key('KeyP', { shiftKey: true }))).toBeNull()
    expect(read(key('KeyP', { ctrlKey: true }))).toBeNull()
  })

  it('aceita chave minúscula', () => {
    expect(readClassifyShortcut(['u', 'm'])(key('KeyM'))).toEqual({ kind: 'select', index: 1 })
  })
})

describe('readChoiceShortcut (§5.4)', () => {
  it('A a E e 1 a 5 respondem, Enter segue', () => {
    expect(readChoiceShortcut(key('KeyB'))).toEqual({ kind: 'select', index: 1 })
    expect(readChoiceShortcut(key('Digit5'))).toEqual({ kind: 'select', index: 4 })
    expect(readChoiceShortcut(key('Enter', { key: 'Enter' }))).toEqual({ kind: 'enter' })
  })

  it('sem cortar e sem as setas', () => {
    expect(readChoiceShortcut(key('KeyA', { shiftKey: true }))).toBeNull()
    expect(readChoiceShortcut(key('ArrowRight', { key: 'ArrowRight' }))).toBeNull()
  })
})
