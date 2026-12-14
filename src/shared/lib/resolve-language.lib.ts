/** Idiomas com pacote de tradução na interface. */
export const APP_LANGUAGES = ['pt', 'en'] as const

export type AppLanguage = (typeof APP_LANGUAGES)[number]

/**
 * A etiqueta BCP 47 de cada idioma da interface: a que vai no `lang` da página,
 * para o navegador e o corretor saberem em que idioma se escreve.
 */
const LANGUAGE_TAGS: Record<AppLanguage, string> = {
  pt: 'pt-BR',
  en: 'en-US',
}

/**
 * O idioma em que o produto sempre começa (regras de acesso e contas, §7.1).
 * O do navegador não conta: só a escolha da pessoa troca o idioma.
 */
export const DEFAULT_LANGUAGE: AppLanguage = 'pt'

/** Chave da escolha de idioma. Escrita só quando alguém mexe no seletor. */
export const LANGUAGE_OVERRIDE_KEY = 'student.language'

/**
 * Idioma da interface correspondente a um locale.
 *
 * O locale pode ser `pt-BR`, `en-US`, `es-ES`...; a interface tem pacote para
 * `pt` e `en`. Locale sem pacote devolve `undefined` em vez de um palpite —
 * quem chama decide o que fazer, e a decisão está em `resolveLanguage`.
 *
 * @param locale Locale de origem (a escolha guardada).
 * @returns Idioma da interface, ou `undefined` se não houver pacote.
 */
export function localeToLanguage(locale: string | undefined | null): AppLanguage | undefined {
  if (!locale) return undefined

  const base = locale.split('-')[0]?.toLowerCase()

  return APP_LANGUAGES.find((language) => language === base)
}

/**
 * Decide o idioma da interface (regras de acesso e contas, §7.1 e §7.2): a
 * escolha guardada, a única feita de propósito, e sem ela o português. O
 * idioma do navegador nunca entra na conta.
 *
 * @param stored A escolha guardada, se houver.
 * @returns Idioma da interface.
 */
export function resolveLanguage(stored: string | undefined | null): AppLanguage {
  return localeToLanguage(stored) ?? DEFAULT_LANGUAGE
}

/**
 * A etiqueta BCP 47 de um idioma. Idioma sem pacote cai no português, como em
 * `resolveLanguage`.
 *
 * @param language Idioma (`pt`, `en`, ou um locale como `pt-BR`).
 * @returns A etiqueta, como `pt-BR`.
 */
export function languageTag(language: string | undefined | null): string {
  return LANGUAGE_TAGS[resolveLanguage(language)]
}
