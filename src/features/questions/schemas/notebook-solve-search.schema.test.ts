import { describe, expect, it } from 'vitest'

import { notebookSolveSearchSchema } from './notebook-solve-search.schema'

describe('notebookSolveSearchSchema', () => {
  it('lê a posição, também em texto', () => {
    expect(notebookSolveSearchSchema.parse({ position: '3' })).toEqual({ position: 3 })
  })

  it('a posição inválida some, sem derrubar a página', () => {
    expect(notebookSolveSearchSchema.parse({ position: 0 })).toEqual({ position: undefined })
    expect(notebookSolveSearchSchema.parse({ position: 'x' })).toEqual({ position: undefined })
  })
})
