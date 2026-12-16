import { describe, expect, it } from 'vitest'

import {
  hasSelectionChanged,
  rememberCourses,
  selectionNote,
  toggleCourseSelection,
} from './course-selection.lib'

describe('toggleCourseSelection', () => {
  it('põe o curso novo no fim, mantendo a ordem de entrada (regras, §5.3)', () => {
    expect(toggleCourseSelection(['b', 'a'], 'c')).toEqual(['b', 'a', 'c'])
  })

  it('tira o curso já marcado', () => {
    expect(toggleCourseSelection(['b', 'a', 'c'], 'a')).toEqual(['b', 'c'])
  })
})

describe('selectionNote (regras de cursos e recorte, §5.15)', () => {
  it('com curso marcado, conta os marcados', () => {
    expect(selectionNote([], ['a'])).toBe('selected')
    expect(selectionNote(['a', 'b'], ['b'])).toBe('selected')
  })

  it('sem curso marcado, confirma do mesmo jeito: entra sem curso, ou sai de todos', () => {
    expect(selectionNote([], [])).toBe('enter-without-course')
    expect(selectionNote(['a'], [])).toBe('leave-all-courses')
  })
})

describe('hasSelectionChanged', () => {
  it('ignora a ordem e vê curso que entrou ou saiu', () => {
    expect(hasSelectionChanged(['a', 'b'], ['b', 'a'])).toBe(false)
    expect(hasSelectionChanged(['a', 'b'], ['a'])).toBe(true)
    expect(hasSelectionChanged(['a', 'b'], ['a', 'c'])).toBe(true)
  })
})

describe('rememberCourses', () => {
  it('acumula os cursos vistos e devolve o mesmo mapa sem novidade (regras, §5.9)', () => {
    const a = { id: 'a' }
    const b = { id: 'b' }
    const first = rememberCourses(new Map(), [a])
    const second = rememberCourses(first, [a, b])

    expect([...second.keys()]).toEqual(['a', 'b'])
    expect(rememberCourses(second, [b])).toBe(second)
  })
})
