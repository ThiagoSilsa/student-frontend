import { describe, expect, it } from 'vitest'
import { readdirSync } from 'node:fs'

/*
  Número de ADR é de um PR só.

  Dois PRs abertos ao mesmo tempo pegam o próximo número livre da `main` e
  entram os dois: no crm-backend foram seis colisões entre 09 e 11/10/2026. O
  teste não impede os dois de nascerem com o mesmo número, mas deixa o segundo
  vermelho assim que o primeiro está na `main` e o CI dele roda de novo sobre ela.
*/
const ADR_DIR = 'docs/arquitetura/adr'

describe('numeração dos ADRs', () => {
  it('não repete número de ADR', () => {
    const porNumero = new Map<string, string[]>()

    for (const arquivo of readdirSync(ADR_DIR)) {
      const numero = /^(\d{4})-.*\.md$/.exec(arquivo)?.[1]

      if (!numero) continue

      porNumero.set(numero, [...(porNumero.get(numero) ?? []), arquivo])
    }

    const repetidos = [...porNumero.entries()]
      .filter(([, arquivos]) => arquivos.length > 1)
      .map(([numero, arquivos]) => `${numero}: ${arquivos.join(' e ')}`)

    expect(repetidos).toEqual([])
  })
})
