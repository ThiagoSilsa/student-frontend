import { describe, expect, it } from 'vitest'

// Lib
import { paginationWindow } from './pagination-window.lib'

describe('paginationWindow', () => {
  it('devolve lista vazia quando há uma página só', () => {
    expect(paginationWindow(1, 1)).toEqual([])
  })

  it('mostra as duas páginas sem reticências', () => {
    expect(paginationWindow(1, 2)).toEqual([1, 2])
    expect(paginationWindow(2, 2)).toEqual([1, 2])
  })

  it('cabe tudo na janela sem reticências quando o total é pequeno', () => {
    expect(paginationWindow(3, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('na primeira página, omite o intervalo do fim', () => {
    expect(paginationWindow(1, 10)).toEqual([1, 2, 3, 'ellipsis', 10])
  })

  it('no meio, mostra a atual com as vizinhas e reticências dos dois lados', () => {
    expect(paginationWindow(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
  })

  it('na última página, omite o intervalo do começo', () => {
    expect(paginationWindow(10, 10)).toEqual([1, 'ellipsis', 8, 9, 10])
  })

  it('com siblings=0, só a atual, a primeira e a última', () => {
    expect(paginationWindow(5, 10, 0)).toEqual([1, 'ellipsis', 5, 'ellipsis', 10])
  })

  it('converge página fora do intervalo para os limites', () => {
    expect(paginationWindow(0, 10)).toEqual([1, 2, 3, 'ellipsis', 10])
    expect(paginationWindow(99, 10)).toEqual([1, 'ellipsis', 8, 9, 10])
  })
})
