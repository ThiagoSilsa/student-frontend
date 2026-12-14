// Testing
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

// Hook
import { usePersistedBoolean } from './use-persisted-boolean'

// Types
import type { PersistedBooleanOptions } from '#/shared/types/persisted-boolean.types'

afterEach(() => {
  localStorage.clear()
})

/** O hook com uma chave que pode chegar depois, como a sessão. */
function renderWithKey(
  storageKey: string | undefined,
  defaultValue: boolean,
  options?: PersistedBooleanOptions,
) {
  return renderHook(({ key }) => usePersistedBoolean(key, defaultValue, options), {
    initialProps: { key: storageKey },
  })
}

describe('usePersistedBoolean', () => {
  it('sem nada guardado, vale o padrão; com algo guardado, vale o guardado', () => {
    expect(renderWithKey('pref-a', true).result.current.value).toBe(true)

    localStorage.setItem('pref-a', 'false')
    expect(renderWithKey('pref-a', true).result.current.value).toBe(false)
  })

  it('trocar grava na chave', () => {
    const { result } = renderWithKey('pref-a', true)

    act(() => result.current.setValue(false))

    expect(result.current.value).toBe(false)
    expect(localStorage.getItem('pref-a')).toBe('false')
  })

  it('outra chave lê o que está guardado nela', () => {
    localStorage.setItem('pref-b', 'false')
    const { result, rerender } = renderWithKey('pref-a', true)

    act(() => result.current.setValue(false))
    rerender({ key: 'pref-b' })
    expect(result.current.value).toBe(false)

    rerender({ key: 'pref-c' })
    expect(result.current.value).toBe(true)
  })

  it('sem chave, a troca vale só na tela, e a chave que chega lê o dela', () => {
    localStorage.setItem('pref-a', 'true')
    const { result, rerender } = renderWithKey(undefined, true)

    act(() => result.current.setValue(false))
    expect(result.current.value).toBe(false)

    rerender({ key: 'pref-a' })

    expect(result.current.value).toBe(true)
    expect(localStorage.getItem('pref-a')).toBe('true')
  })

  it('com keepChoiceBeforeKey, a troca feita sem chave fica e é gravada na chave que chega', () => {
    localStorage.setItem('pref-a', 'true')
    const { result, rerender } = renderWithKey(undefined, true, { keepChoiceBeforeKey: true })

    act(() => result.current.setValue(false))
    rerender({ key: 'pref-a' })

    expect(result.current.value).toBe(false)
    expect(localStorage.getItem('pref-a')).toBe('false')
  })

  it('com keepChoiceBeforeKey, a escolha de uma chave não passa para a seguinte', () => {
    const { result, rerender } = renderWithKey('pref-a', true, { keepChoiceBeforeKey: true })

    act(() => result.current.setValue(false))
    rerender({ key: 'pref-b' })

    expect(result.current.value).toBe(true)
    expect(localStorage.getItem('pref-b')).toBeNull()
  })
})
