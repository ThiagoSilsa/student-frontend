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

describe('resolveLanguage (regras de acesso e contas, §7)', () => {
  it('vale a escolha guardada', () => {
    expect(resolveLanguage('en')).toBe('en')
    expect(resolveLanguage('pt')).toBe('pt')
  })

  it.each([null, undefined, ''])('sem escolha guardada (%s), começa em português', (stored) => {
    expect(resolveLanguage(stored)).toBe('pt')
  })

  it('escolha guardada sem pacote cai no português', () => {
    expect(resolveLanguage('es-ES')).toBe('pt')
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

  it('idioma sem pacote cai no português', () => {
    expect(languageTag('es-ES')).toBe('pt-BR')
    expect(languageTag(undefined)).toBe('pt-BR')
  })
})
