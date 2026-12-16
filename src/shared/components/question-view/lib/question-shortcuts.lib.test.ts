import { describe, expect, it } from 'vitest'

import { readQuestionShortcut, shouldIgnoreShortcut } from './question-shortcuts.lib'
import type { ShortcutKey, ShortcutTarget } from './question-shortcuts.lib'

/** Uma tecla sem modificador. */
function key(code: string, keyName = '', patch: Partial<ShortcutKey> = {}): ShortcutKey {
  return {
    code,
    key: keyName,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...patch,
  }
}

/** Um elemento em foco. */
function target(tagName: string, patch: Partial<ShortcutTarget> = {}): ShortcutTarget {
  return { tagName, isContentEditable: false, role: null, isAlternative: false, ...patch }
}

describe('readQuestionShortcut', () => {
  it('letra e número marcam a alternativa (regras de Questões, §4.6)', () => {
    expect(readQuestionShortcut(key('KeyA'))).toEqual({ kind: 'select', index: 0 })
    expect(readQuestionShortcut(key('KeyE'))).toEqual({ kind: 'select', index: 4 })
    expect(readQuestionShortcut(key('Digit3'))).toEqual({ kind: 'select', index: 2 })
    expect(readQuestionShortcut(key('Numpad5'))).toEqual({ kind: 'select', index: 4 })
  })

  it('com Shift, corta', () => {
    expect(readQuestionShortcut(key('KeyB', 'B', { shiftKey: true }))).toEqual({
      kind: 'cut',
      index: 1,
    })
  })

  it('Enter e as setas', () => {
    expect(readQuestionShortcut(key('Enter', 'Enter'))).toEqual({ kind: 'enter' })
    expect(readQuestionShortcut(key('ArrowRight', 'ArrowRight'))).toEqual({ kind: 'next' })
    expect(readQuestionShortcut(key('ArrowLeft', 'ArrowLeft'))).toEqual({ kind: 'previous' })
  })

  it('ignora outras teclas, F, 6, e os modificadores Ctrl, Cmd e Alt', () => {
    expect(readQuestionShortcut(key('KeyF', 'f'))).toBeNull()
    expect(readQuestionShortcut(key('Digit6', '6'))).toBeNull()
    expect(readQuestionShortcut(key('KeyA', 'a', { ctrlKey: true }))).toBeNull()
    expect(readQuestionShortcut(key('KeyA', 'a', { metaKey: true }))).toBeNull()
    expect(readQuestionShortcut(key('ArrowLeft', 'ArrowLeft', { altKey: true }))).toBeNull()
    expect(readQuestionShortcut(key('Enter', 'Enter', { shiftKey: true }))).toBeNull()
  })
})

describe('shouldIgnoreShortcut', () => {
  it('fica quieto enquanto o aluno escreve ou num controle que trata as teclas', () => {
    const select = { kind: 'select', index: 0 } as const

    expect(shouldIgnoreShortcut(select, target('TEXTAREA'))).toBe(true)
    expect(shouldIgnoreShortcut(select, target('INPUT'))).toBe(true)
    expect(shouldIgnoreShortcut(select, target('DIV', { isContentEditable: true }))).toBe(true)
    expect(shouldIgnoreShortcut(select, target('BUTTON', { role: 'combobox' }))).toBe(true)
    expect(shouldIgnoreShortcut(select, target('BUTTON'))).toBe(false)
    expect(shouldIgnoreShortcut(select, null)).toBe(false)
  })

  it('na aba, as setas e o Enter são dela, e as letras continuam valendo', () => {
    const tab = target('BUTTON', { role: 'tab' })

    expect(shouldIgnoreShortcut({ kind: 'next' }, tab)).toBe(true)
    expect(shouldIgnoreShortcut({ kind: 'previous' }, tab)).toBe(true)
    expect(shouldIgnoreShortcut({ kind: 'select', index: 1 }, tab)).toBe(false)
  })

  it('deixa o Enter para o botão ou link em foco', () => {
    expect(shouldIgnoreShortcut({ kind: 'enter' }, target('BUTTON'))).toBe(true)
    expect(shouldIgnoreShortcut({ kind: 'enter' }, target('A'))).toBe(true)
    expect(shouldIgnoreShortcut({ kind: 'enter' }, target('BODY'))).toBe(false)
    expect(shouldIgnoreShortcut({ kind: 'next' }, target('BUTTON'))).toBe(false)
  })

  it('na alternativa recém-clicada, o Enter responde em vez de desmarcá-la', () => {
    expect(shouldIgnoreShortcut({ kind: 'enter' }, target('BUTTON', { isAlternative: true }))).toBe(
      false,
    )
  })
})
