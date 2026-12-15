import { describe, expect, it } from 'vitest'

import { notebookSolveSearchSchema } from './notebook-solve-search.schema'

describe('notebookSolveSearchSchema (regras de Questões, §3.8)', () => {
  it('lê a página, o tamanho e a posição, também em texto', () => {
    expect(notebookSolveSearchSchema.parse({ page: '2', pageSize: '5', position: '3' })).toEqual({
      page: 2,
      pageSize: 5,
      position: 3,
    })
  })

  it('o valor que não vale some, sem derrubar os outros', () => {
    expect(notebookSolveSearchSchema.parse({ page: 0, pageSize: 15, position: 'x' })).toEqual({})
    expect(notebookSolveSearchSchema.parse({ page: 'x', pageSize: 10 })).toEqual({ pageSize: 10 })
  })
})
