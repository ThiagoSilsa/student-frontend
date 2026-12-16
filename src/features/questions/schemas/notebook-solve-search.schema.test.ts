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

  it('lê a questão sozinha do caderno de erros (§4.15)', () => {
    const question = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
    expect(notebookSolveSearchSchema.parse({ questionId: question })).toEqual({
      questionId: question,
    })
    expect(notebookSolveSearchSchema.parse({ questionId: '100013' })).toEqual({})
  })

  it('o valor que não vale some, sem derrubar os outros', () => {
    expect(notebookSolveSearchSchema.parse({ page: 0, pageSize: 15, position: 'x' })).toEqual({})
    expect(notebookSolveSearchSchema.parse({ page: 'x', pageSize: 10 })).toEqual({ pageSize: 10 })
  })
})
