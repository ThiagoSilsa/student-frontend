import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'

/*
  Nenhum teste do repositório olhava os catálogos.

  O `t` é dublado nos testes de componente e devolve a própria chave — é a
  convenção da casa —, e por isso uma chave **usada e não traduzida** passa
  batido. Aqui os arquivos são lidos de verdade, que é o único jeito de o
  defeito aparecer: a varredura é a do repositório inteiro.
*/
/** O `common` das locales não segue o nome do par, e entra na mão. */
const LOCALES = { pt: 'src/i18n/locales/pt/common.json', en: 'src/i18n/locales/en/common.json' }

/** Os pares `pt.json`/`en.json` do repositório. */
function catalogPairs(dir = 'src'): { pt: string; en: string }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`
    if (entry.isDirectory()) return catalogPairs(path)

    return entry.name === 'pt.json' ? [{ pt: path, en: path.replace(/pt\.json$/, 'en.json') }] : []
  })
}

type Catalog = Record<string, unknown>

function read(file: string): Catalog {
  return JSON.parse(readFileSync(file, 'utf8')) as Catalog
}

/**
 * Todas as chaves, no caminho pontuado que o `t` recebe. A lista conta como uma
 * chave só, porque cada idioma tem os próprios termos e o tamanho muda (as
 * palavras-chave da busca do menu). O `[]` no fim faz a lista num idioma e o
 * texto no outro divergirem.
 */
function keys(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) return [`${prefix}[]`]
  if (typeof value !== 'object' || value === null) return [prefix]

  return Object.entries(value as Catalog).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  )
}

describe('catálogos de i18n', () => {
  it('tem as mesmas chaves em pt e en, em todos os catálogos', () => {
    const pares = [...catalogPairs(), LOCALES]

    // Sem isto, uma varredura que não acha arquivo nenhum passaria sem olhar.
    expect(pares.length).toBeGreaterThan(5)

    for (const par of pares) {
      expect(keys(read(par.en)).sort(), `en de ${par.en}`).toEqual(keys(read(par.pt)).sort())
    }
  })
})
