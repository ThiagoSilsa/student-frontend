import { describe, expect, it } from 'vitest'

import { notebookCreationCheck } from './question-notebook.lib'

describe('notebookCreationCheck', () => {
  it('cria com ao menos uma questão e até o limite (regras de Questões, §3.7)', () => {
    expect(notebookCreationCheck(1, 500)).toBe('ok')
    expect(notebookCreationCheck(500, 500)).toBe('ok')
  })

  it('não cria sem questão, acima do limite nem antes de a lista responder', () => {
    expect(notebookCreationCheck(0, 500)).toBe('empty')
    expect(notebookCreationCheck(501, 500)).toBe('too-many')
    expect(notebookCreationCheck(undefined, 500)).toBe('loading')
  })
})
