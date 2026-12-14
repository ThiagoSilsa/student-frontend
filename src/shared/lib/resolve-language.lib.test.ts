import { describe, expect, it } from 'vitest'

// Lib
import { languageTag, localeToLanguage, resolveLanguage } from './resolve-language.lib'

describe('localeToLanguage', () => {
  it.each([
    ['pt-BR', 'pt'],
    ['en-US', 'en'],
    ['pt', 'pt'],
    ['EN-us', 'en'],
  ])('%s vira %s', (locale, expected) => {
    expect(localeToLanguage(locale)).toBe(expected)
  })

  it.each(['es-ES', 'fr-FR', '', null, undefined])(
    'devolve undefined para %s, que não tem pacote',
    (locale) => {
      expect(localeToLanguage(locale)).toBeUndefined()
    },
  )
})

describe('resolveLanguage', () => {
  it('a escolha manual vem antes do navegador', () => {
    expect(resolveLanguage({ override: 'en', fallback: 'pt-BR' })).toBe('en')
  })

  it('sem escolha manual, vale o de partida', () => {
    expect(resolveLanguage({ override: null, fallback: 'en-US' })).toBe('en')
  })

  it('escolha manual sem pacote cai no de partida', () => {
    expect(resolveLanguage({ override: 'es', fallback: 'en-US' })).toBe('en')
  })

  it('nada reconhecível cai no primeiro idioma', () => {
    expect(resolveLanguage({ override: null, fallback: 'fr-FR' })).toBe('pt')
  })
})

describe('languageTag', () => {
  it.each([
    ['pt', 'pt-BR'],
    ['en', 'en-US'],
    ['en-GB', 'en-US'],
  ])('%s vai no lang como %s', (language, expected) => {
    expect(languageTag(language)).toBe(expected)
  })

  it('idioma sem pacote cai no primeiro idioma', () => {
    expect(languageTag('es-ES')).toBe('pt-BR')
    expect(languageTag(undefined)).toBe('pt-BR')
  })
})
