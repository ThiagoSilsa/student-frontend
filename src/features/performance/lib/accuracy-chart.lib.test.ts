import { describe, expect, it } from 'vitest'

import { accuracyChartOrder, accuracyChartRows, wrapAxisLabel } from './accuracy-chart.lib'

const line = (name: string, correct: number, answered: number) => ({ name, correct, answered })
const names = (rows: readonly { name: string }[]) => rows.map((row) => row.name)

describe('accuracyChartOrder (regras de Desempenho, §4.16)', () => {
  it('ordena pela taxa, da maior para a menor, sem mudar a lista recebida', () => {
    const rows = [line('Penal', 10, 20), line('Português', 18, 20), line('Informática', 0, 12)]
    expect(names(accuracyChartOrder(rows))).toEqual(['Português', 'Penal', 'Informática'])
    expect(names(rows)).toEqual(['Penal', 'Português', 'Informática'])
  })

  it('no empate, mais respostas primeiro, e depois a ordem da classificação', () => {
    const rows = [line('A', 5, 10), line('B', 10, 20), line('C', 5, 10)]
    expect(names(accuracyChartOrder(rows))).toEqual(['B', 'A', 'C'])
  })

  it('"Poucas respostas" no fim, pelo mesmo critério, e as sem resposta por último', () => {
    const rows = [
      line('Sem resposta', 0, 0),
      line('Poucas, todas certas', 3, 3),
      line('Regular', 12, 20),
      line('Poucas, metade', 2, 4),
      line('Atenção', 2, 10),
    ]
    expect(names(accuracyChartOrder(rows))).toEqual([
      'Regular',
      'Atenção',
      'Poucas, todas certas',
      'Poucas, metade',
      'Sem resposta',
    ])
  })

  it('lista vazia fica vazia', () => {
    expect(accuracyChartOrder([])).toEqual([])
  })
})

describe('accuracyChartRows (§4.16 e §4.18)', () => {
  it('sem "Fora do edital", é a ordem do gráfico', () => {
    const rows = [line('Penal', 10, 20), line('Português', 18, 20)]
    expect(names(accuracyChartRows(rows, null))).toEqual(['Português', 'Penal'])
  })

  it('"Fora do edital" fica sempre no fim, fora da ordem pela taxa', () => {
    const rows = [line('Penal', 10, 20), line('Português', 2, 20)]
    const outside = line('Fora do edital', 20, 20)
    expect(names(accuracyChartRows(rows, outside))).toEqual([
      'Penal',
      'Português',
      'Fora do edital',
    ])
  })
})

describe('wrapAxisLabel (§4.16)', () => {
  it('deixa numa linha o nome que cabe', () => {
    expect(wrapAxisLabel('Direito Penal', 17)).toEqual(['Direito Penal'])
  })

  it('quebra entre as palavras, em linhas inteiras', () => {
    expect(wrapAxisLabel('Raciocínio Lógico-Matemático', 17)).toEqual([
      'Raciocínio',
      'Lógico-Matemático',
    ])
    expect(wrapAxisLabel('Direito Processual Penal', 17)).toEqual(['Direito', 'Processual Penal'])
    expect(wrapAxisLabel('Conhecimentos Específicos', 24)).toEqual(['Conhecimentos', 'Específicos'])
  })

  it('o que não cabe em duas linhas termina com reticências na segunda', () => {
    expect(wrapAxisLabel('Direito Penal e Processual Penal', 10)).toEqual(['Direito', 'Penal e P…'])
  })

  it('a palavra maior que a linha é cortada com reticências', () => {
    expect(wrapAxisLabel('Inconstitucionalíssimo', 10)).toEqual(['Inconstit…'])
    expect(wrapAxisLabel('Inconstitucionalíssimo Penal', 10, 2)).toEqual(['Inconstit…', 'Penal'])
  })

  it('nome vazio vira uma linha vazia', () => {
    expect(wrapAxisLabel('  ', 10)).toEqual([''])
  })
})
