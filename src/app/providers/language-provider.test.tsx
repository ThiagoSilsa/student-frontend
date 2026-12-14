// React
import { renderHook, act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Provider
import { LanguageProvider, useLanguagePreference } from './language-provider'

// Lib
import { LANGUAGE_OVERRIDE_KEY } from '#/shared/lib/resolve-language.lib'

// Types
import type { ReactNode } from 'react'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

/** Idioma que o i18next diz estar em uso; começa no detectado do navegador. */
let currentLanguage = 'en'
const changeLanguage = vi.fn(async (next: string) => {
  currentLanguage = next
})

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      get language() {
        return currentLanguage
      },
      changeLanguage,
    },
  }),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function render() {
  return renderHook(() => useLanguagePreference(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <LanguageProvider>{children}</LanguageProvider>
    ),
  })
}

/** Simula abrir o app de novo: novo provedor, mesmo armazenamento. */
function reopen(browserLanguage = 'en-US') {
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(browserLanguage)
  currentLanguage = browserLanguage
  return render()
}

beforeEach(() => {
  window.localStorage.clear()
  changeLanguage.mockClear()
  currentLanguage = 'en'
  document.documentElement.lang = 'pt-BR'
})

describe('sem escolha manual', () => {
  it('vale o idioma do navegador', () => {
    const { result } = reopen('pt-BR')

    expect(result.current.language).toBe('pt')
    expect(result.current.override).toBeNull()
  })

  it('aplica o idioma no i18next e no lang da página', () => {
    reopen('en-US')

    expect(changeLanguage).toHaveBeenCalledWith('en')
    expect(document.documentElement.lang).toBe('en-US')
  })

  it('navegador sem pacote cai no primeiro idioma', () => {
    const { result } = reopen('fr-FR')

    expect(result.current.language).toBe('pt')
  })
})

describe('com escolha manual', () => {
  it('a escolha passa por cima do navegador', () => {
    const { result } = reopen('pt-BR')
    act(() => result.current.setLanguage('en'))

    expect(result.current.language).toBe('en')
    expect(result.current.override).toBe('en')
    expect(changeLanguage).toHaveBeenCalledWith('en')
  })

  it('a escolha fica guardada', () => {
    const { result } = reopen('pt-BR')
    act(() => result.current.setLanguage('en'))

    expect(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)).toBe('en')
  })

  it('escolher "Padrão do navegador" apaga a escolha e volta ao navegador', () => {
    const { result } = reopen('pt-BR')
    act(() => result.current.setLanguage('en'))
    act(() => result.current.setLanguage(null))

    expect(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)).toBeNull()
    expect(result.current.language).toBe('pt')
  })

  it('a escolha guardada vale desde a primeira renderização', () => {
    window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, 'en')

    const { result } = reopen('pt-BR')

    expect(result.current.language).toBe('en')
  })

  it('valor guardado que não é idioma do app é ignorado', () => {
    window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, 'xx')

    const { result } = reopen('pt-BR')

    expect(result.current.override).toBeNull()
    expect(result.current.language).toBe('pt')
  })
})
