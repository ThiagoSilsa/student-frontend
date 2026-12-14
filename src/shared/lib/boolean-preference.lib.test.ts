// Testing
import { afterEach, describe, expect, it, vi } from 'vitest'

// Shared mocks
import { stubUnavailableStorage } from '#/shared/mocks/storage.test-support'

// Lib
import { readBooleanPreference, writeBooleanPreference } from './boolean-preference.lib'

describe('boolean-preference.lib', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    window.localStorage.clear()
  })

  it('devolve nulo sem escolha guardada', () => {
    expect(readBooleanPreference('secao')).toBeNull()
  })

  it('guarda e lê a escolha aberta e a fechada', () => {
    writeBooleanPreference('secao', true)
    expect(readBooleanPreference('secao')).toBe(true)

    writeBooleanPreference('secao', false)
    expect(readBooleanPreference('secao')).toBe(false)
  })

  it('ignora um valor que não é booleano', () => {
    window.localStorage.setItem('secao', 'talvez')
    expect(readBooleanPreference('secao')).toBeNull()
  })

  it('não quebra sem armazenamento no navegador', () => {
    const storage = stubUnavailableStorage('localStorage')

    expect(readBooleanPreference('secao')).toBeNull()
    expect(() => writeBooleanPreference('secao', true)).not.toThrow()
    expect(storage.getItem).toHaveBeenCalled()
    expect(storage.setItem).toHaveBeenCalled()
  })
})
