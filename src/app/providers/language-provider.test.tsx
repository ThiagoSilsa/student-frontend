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

/** Idioma que o i18next diz estar em uso. */
let currentLanguage = 'pt'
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

/** Simula abrir o app: novo provedor, mesmo armazenamento, o navegador no idioma dado. */
function open(browserLanguage = 'en-US') {
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(browserLanguage)
  return renderHook(() => useLanguagePreference(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <LanguageProvider>{children}</LanguageProvider>
    ),
  })
}

beforeEach(() => {
  window.localStorage.clear()
  changeLanguage.mockClear()
  currentLanguage = 'pt'
  document.documentElement.lang = 'pt-BR'
})

describe('sem escolha guardada (regras de acesso e contas, §7.1)', () => {
  it('começa em português mesmo com o navegador em inglês', () => {
    const { result } = open('en-US')

    expect(result.current.language).toBe('pt')
    expect(changeLanguage).not.toHaveBeenCalled()
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('volta ao português se o i18next estiver em outro idioma', () => {
    currentLanguage = 'en'
    open('en-US')

    expect(changeLanguage).toHaveBeenCalledWith('pt')
  })

  it('não grava escolha nenhuma só por abrir', () => {
    open('en-US')

    expect(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)).toBeNull()
  })
})

describe('escolha da pessoa (§7.2)', () => {
  it('troca o idioma no i18next e no lang da página', () => {
    const { result } = open('pt-BR')
    act(() => result.current.setLanguage('en'))

    expect(result.current.language).toBe('en')
    expect(changeLanguage).toHaveBeenCalledWith('en')
    expect(document.documentElement.lang).toBe('en-US')
  })

  it('a escolha fica guardada e vale ao abrir de novo', () => {
    const first = open('pt-BR')
    act(() => first.result.current.setLanguage('en'))
    first.unmount()

    expect(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)).toBe('en')
    expect(open('pt-BR').result.current.language).toBe('en')
  })

  it('voltar ao português também é uma escolha guardada', () => {
    window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, 'en')
    const { result } = open('en-US')
    act(() => result.current.setLanguage('pt'))

    expect(result.current.language).toBe('pt')
    expect(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)).toBe('pt')
  })

  it('valor guardado que não é idioma do app é ignorado', () => {
    window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, 'xx')

    expect(open('en-US').result.current.language).toBe('pt')
  })
})
