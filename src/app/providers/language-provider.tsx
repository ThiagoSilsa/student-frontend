// React
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Lib
import {
  LANGUAGE_OVERRIDE_KEY,
  languageTag,
  localeToLanguage,
  resolveLanguage,
} from '#/shared/lib/resolve-language.lib'

// Types
import type { ReactNode } from 'react'
import type { AppLanguage } from '#/shared/lib/resolve-language.lib'

type LanguagePreference = {
  /** Idioma em uso agora. */
  language: AppLanguage
  /** Escolha manual de quem usa, ou `null` quando se está seguindo o navegador. */
  override: AppLanguage | null
  /** Troca o idioma. `null` apaga a escolha e volta a seguir o navegador. */
  setLanguage: (next: AppLanguage | null) => void
}

const LanguageContext = createContext<LanguagePreference | null>(null)

/** Lê a escolha manual guardada, ignorando valor que não seja idioma nosso. */
function readOverride(): AppLanguage | null {
  if (typeof window === 'undefined') return null

  return localeToLanguage(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY)) ?? null
}

/**
 * Decide o idioma da interface: a escolha manual de quem usa ou, sem ela, o
 * idioma do navegador. Fica fora da área privada porque o seletor também
 * aparece no login.
 *
 * **A escolha manual tem chave própria, e é escrita só aqui.** O detector do
 * i18next gravaria a cada `changeLanguage` se configurado com `caches`, e a
 * opção "Padrão do navegador" perderia como se distinguir de uma escolha.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()

  /*
    O que está guardado vira estado, e não leitura direta a cada renderização:
    escolher "Padrão" estando já no idioma do navegador não muda o idioma, então
    o i18next não emitiria evento nenhum — e o seletor continuaria marcando a
    escolha antiga.
  */
  const [override, setOverride] = useState<AppLanguage | null>(readOverride)
  // O navegador, e não o `i18n.language`: o detector do i18next já começa pela
  // escolha guardada, e "Padrão do navegador" precisa do idioma de fato dele.
  const [browserLanguage] = useState(() =>
    typeof navigator === 'undefined' ? i18n.language : navigator.language,
  )

  const language = resolveLanguage({ override, fallback: browserLanguage })

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language)
    }
  }, [i18n, language])

  // O `<html lang>` nasce em `pt-BR` no `RootDocument`, que fica fora deste
  // provedor; daqui ele acompanha o idioma em uso, e os campos o herdam.
  useEffect(() => {
    document.documentElement.lang = languageTag(language)
  }, [language])

  const setLanguage = useCallback((next: AppLanguage | null) => {
    if (next) {
      window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, next)
    } else {
      window.localStorage.removeItem(LANGUAGE_OVERRIDE_KEY)
    }

    // O efeito acima aplica em seguida, a partir do estado novo.
    setOverride(next)
  }, [])

  const value = useMemo<LanguagePreference>(
    () => ({ language, override, setLanguage }),
    [language, override, setLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

/**
 * Preferência de idioma: o que está em uso, a escolha manual e como trocar.
 *
 * @returns A preferência de idioma.
 */
export function useLanguagePreference(): LanguagePreference {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguagePreference precisa estar dentro de LanguageProvider')
  }

  return context
}
