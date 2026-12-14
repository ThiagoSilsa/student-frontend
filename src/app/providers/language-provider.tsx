// React
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Lib
import {
  LANGUAGE_OVERRIDE_KEY,
  languageTag,
  resolveLanguage,
} from '#/shared/lib/resolve-language.lib'

// Types
import type { ReactNode } from 'react'
import type { AppLanguage } from '#/shared/lib/resolve-language.lib'

type LanguagePreference = {
  /** Idioma em uso agora. */
  language: AppLanguage
  /** Troca o idioma e guarda a escolha. */
  setLanguage: (next: AppLanguage) => void
}

const LanguageContext = createContext<LanguagePreference | null>(null)

/** Lê a escolha guardada; sem ela, ou com valor que não seja idioma nosso, português. */
function readLanguage(): AppLanguage {
  if (typeof window === 'undefined') return resolveLanguage(null)

  return resolveLanguage(window.localStorage.getItem(LANGUAGE_OVERRIDE_KEY))
}

/**
 * Decide o idioma da interface (regras de acesso e contas, §7): o produto
 * começa sempre em português, e só a escolha da pessoa no seletor troca o
 * idioma. O do navegador não conta. Fica fora da área privada porque o
 * seletor também aparece no login.
 *
 * **A escolha tem chave própria, e é escrita só aqui.** O detector do i18next
 * gravaria a cada `changeLanguage` se configurado com `caches`, e o idioma de
 * partida viraria uma escolha que ninguém fez.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  const [language, setLanguageState] = useState<AppLanguage>(readLanguage)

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

  const setLanguage = useCallback((next: AppLanguage) => {
    window.localStorage.setItem(LANGUAGE_OVERRIDE_KEY, next)
    // O efeito acima aplica em seguida, a partir do estado novo.
    setLanguageState(next)
  }, [])

  const value = useMemo<LanguagePreference>(
    () => ({ language, setLanguage }),
    [language, setLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

/**
 * Preferência de idioma: o que está em uso e como trocar.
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
