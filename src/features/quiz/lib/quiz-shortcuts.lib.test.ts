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

describe('readClassifyShortcut (regras de Quiz, §5.7)', () => {
  const read = readClassifyShortcut(['P', 'D', 'O'])

  it('a letra de cada lista marca', () => {
    expect(read(key('KeyP'))).toEqual({ kind: 'select', index: 0 })
    expect(read(key('KeyD'))).toEqual({ kind: 'select', index: 1 })
    expect(read(key('KeyO'))).toEqual({ kind: 'select', index: 2 })
    expect(read(key('KeyA'))).toBeNull()
  })

  it('1 a n marca, na fileira ou no teclado numérico; além de n, nada', () => {
    expect(read(key('Digit1'))).toEqual({ kind: 'select', index: 0 })
    expect(read(key('Numpad3'))).toEqual({ kind: 'select', index: 2 })
    expect(read(key('Digit4'))).toBeNull()
  })

  it('Shift com a letra ou o número corta', () => {
    expect(read(key('KeyD', { shiftKey: true }))).toEqual({ kind: 'cut', index: 1 })
    expect(read(key('Digit3', { shiftKey: true }))).toEqual({ kind: 'cut', index: 2 })
    expect(read(key('KeyA', { shiftKey: true }))).toBeNull()
    expect(read(key('Digit4', { shiftKey: true }))).toBeNull()
  })

  it('Enter confirma ou segue; com Ctrl, Alt, Meta ou Shift + Enter, nada', () => {
    expect(read(key('Enter', { key: 'Enter' }))).toEqual({ kind: 'enter' })
    expect(read(key('Enter', { key: 'Enter', shiftKey: true }))).toBeNull()
    expect(read(key('KeyP', { ctrlKey: true }))).toBeNull()
    expect(read(key('KeyP', { altKey: true }))).toBeNull()
    expect(read(key('KeyP', { metaKey: true }))).toBeNull()
  })

  it('aceita chave minúscula', () => {
    expect(readClassifyShortcut(['u', 'm'])(key('KeyM'))).toEqual({ kind: 'select', index: 1 })
  })
})

describe('readChoiceShortcut (§5.7)', () => {
  it('A a E e 1 a 5 marcam, Enter confirma ou segue', () => {
    expect(readChoiceShortcut(key('KeyB'))).toEqual({ kind: 'select', index: 1 })
    expect(readChoiceShortcut(key('Digit5'))).toEqual({ kind: 'select', index: 4 })
    expect(readChoiceShortcut(key('Enter', { key: 'Enter' }))).toEqual({ kind: 'enter' })
  })

  it('Shift com a letra ou o número corta', () => {
    expect(readChoiceShortcut(key('KeyA', { shiftKey: true }))).toEqual({ kind: 'cut', index: 0 })
    expect(readChoiceShortcut(key('Numpad2', { shiftKey: true }))).toEqual({
      kind: 'cut',
      index: 1,
    })
  })

  it('sem as setas, que a rodada não usa', () => {
    expect(readChoiceShortcut(key('ArrowRight', { key: 'ArrowRight' }))).toBeNull()
    expect(readChoiceShortcut(key('ArrowLeft', { key: 'ArrowLeft' }))).toBeNull()
  })
})
