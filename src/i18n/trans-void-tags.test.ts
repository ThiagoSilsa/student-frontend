import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'

/*
  O `Trans` lê as tags do texto com o `html-parse-stringify`, que trata os
  elementos vazios do HTML (`link`, `br`, `img`…) como tags sem conteúdo: em
  `<link>Questões</link>`, o `<link>` fecha na hora, o componente sai vazio e o
  texto cai fora dele. Foi assim que 7 links das Configurações ficaram sem texto
  e sem clique. Um elemento vazio nunca tem tag de fechamento, então a presença
  dela no catálogo basta para achar o defeito.
*/
const VOID_ELEMENTS = [
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]

const CLOSING_VOID_TAG = new RegExp(`</(${VOID_ELEMENTS.join('|')})>`)

/** Os catálogos `pt.json`/`en.json` do repositório e os das locales (o `common`). */
function catalogFiles(dir = 'src'): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`
    if (entry.isDirectory()) return catalogFiles(path)

    const isPair = entry.name === 'pt.json' || entry.name === 'en.json'
    const isLocale = path.startsWith('src/i18n/locales/') && entry.name.endsWith('.json')
    return isPair || isLocale ? [path] : []
  })
}

/** Os textos do catálogo, cada um com o caminho pontuado da chave. */
function texts(value: unknown, prefix = ''): [string, string][] {
  if (typeof value === 'string') return [[prefix, value]]
  if (typeof value !== 'object' || value === null) return []

  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    texts(child, prefix ? `${prefix}.${key}` : key),
  )
}

describe('tags do Trans nos catálogos', () => {
  it('acha os catálogos das features e o comum', () => {
    const files = catalogFiles()

    expect(files).toContain('src/features/login/i18n/pt.json')
    expect(files).toContain('src/i18n/locales/en/common.json')
  })

  it('nenhum texto usa como tag o nome de um elemento vazio do HTML', () => {
    const offenders = catalogFiles().flatMap((file) =>
      texts(JSON.parse(readFileSync(file, 'utf8')))
        .filter(([, text]) => CLOSING_VOID_TAG.test(text))
        .map(([key]) => `${file}: ${key}`),
    )

    expect(offenders).toEqual([])
  })
})
