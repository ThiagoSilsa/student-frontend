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

/** Chave da escolha manual. Escrita só quando alguém mexe no seletor. */
export const LANGUAGE_OVERRIDE_KEY = 'student.language'

/**
 * Idioma da interface correspondente a um locale.
 *
 * O locale pode ser `pt-BR`, `en-US`, `es-ES`...; a interface tem pacote para
 * `pt` e `en`. Locale sem pacote devolve `undefined` em vez de um palpite —
 * quem chama decide o que fazer, e a decisão está em `resolveLanguage`.
 *
 * @param locale Locale de origem (escolha guardada ou navegador).
 * @returns Idioma da interface, ou `undefined` se não houver pacote.
 */
export function localeToLanguage(locale: string | undefined | null): AppLanguage | undefined {
  if (!locale) return undefined

  const base = locale.split('-')[0]?.toLowerCase()

  return APP_LANGUAGES.find((language) => language === base)
}

type ResolveLanguageInput = {
  /** Escolha manual de quem usa. Vale sobre tudo. */
  override?: string | null
  /** O que vale quando não há escolha — em geral, o navegador. */
  fallback: string
}

/**
 * Decide o idioma da interface: a escolha manual, que é a única feita de
 * propósito, e na falta dela o idioma de partida (o do navegador). Locale sem
 * pacote de tradução não conta, e nada reconhecível cai no primeiro idioma.
 *
 * @param input Escolha manual e idioma de partida.
 * @returns Idioma da interface.
 */
export function resolveLanguage({ override, fallback }: ResolveLanguageInput): AppLanguage {
  return localeToLanguage(override) ?? localeToLanguage(fallback) ?? APP_LANGUAGES[0]
}

/**
 * A etiqueta BCP 47 de um idioma. Idioma sem pacote cai no de partida, como em
 * `resolveLanguage`.
 *
 * @param language Idioma (`pt`, `en`, ou um locale como `pt-BR`).
 * @returns A etiqueta, como `pt-BR`.
 */
export function languageTag(language: string | undefined | null): string {
  return LANGUAGE_TAGS[localeToLanguage(language) ?? APP_LANGUAGES[0]]
}
