import { describe, expect, it } from 'vitest'

import {
  accuracyPercent,
  answeredPercent,
  notebookPermissions,
  recoveredPercent,
  resolveNotebookTab,
  splitNotebooksByTab,
} from './notebook-tabs.lib'

import type { NotebookView } from '#/shared/types/notebook.types'

function notebook(id: string, patch: Partial<NotebookView> = {}): NotebookView {
  return {
    id,
    kind: 'custom',
    name: id,
    weekStart: null,
    source: 'manual',
    course: null,
    questionCount: 10,
    progress: { answered: 0, correct: 0, wrong: 0 },
    nextPosition: 1,
    solved: false,
    createdAt: '2026-12-10T12:00:00.000Z',
    recoveredCount: null,
    resetAt: null,
    ...patch,
  }
}

describe('splitNotebooksByTab', () => {
  it('separa os do aluno, os de erros e os resolvidos, mantendo a ordem (regras de Cadernos, §6.1)', () => {
    const tabs = splitNotebooksByTab([
      notebook('a'),
      notebook('b', { solved: true }),
      notebook('c'),
      notebook('w1', { kind: 'weekly_errors', name: null, weekStart: '2026-12-07' }),
      notebook('w2', { kind: 'weekly_errors', name: null, solved: true }),
    ])

    expect(tabs.mine.map((item) => item.id)).toEqual(['a', 'c'])
    expect(tabs.weekly.map((item) => item.id)).toEqual(['w1'])
    expect(tabs.solved.map((item) => item.id)).toEqual(['b', 'w2'])
  })

  it('sem caderno, as abas ficam vazias', () => {
    expect(splitNotebooksByTab([])).toEqual({ mine: [], weekly: [], solved: [] })
  })
})

describe('answeredPercent', () => {
  it('arredonda a parte respondida; o vazio dá zero (§6.2)', () => {
    expect(
      answeredPercent({ questionCount: 3, progress: { answered: 1, correct: 1, wrong: 0 } }),
    ).toBe(33)
    expect(
      answeredPercent({ questionCount: 0, progress: { answered: 0, correct: 0, wrong: 0 } }),
    ).toBe(0)
  })
})

describe('accuracyPercent (regras de Cadernos, §6.4)', () => {
  it('as certas sobre as respondidas, arredondado', () => {
    expect(accuracyPercent({ progress: { answered: 3, correct: 2, wrong: 1 } })).toBe(67)
    expect(accuracyPercent({ progress: { answered: 4, correct: 4, wrong: 0 } })).toBe(100)
    expect(accuracyPercent({ progress: { answered: 2, correct: 0, wrong: 2 } })).toBe(0)
  })

  it('sem resposta não é 0%: é nulo', () => {
    expect(accuracyPercent({ progress: { answered: 0, correct: 0, wrong: 0 } })).toBeNull()
  })
})

describe('recoveredPercent (regras de Cadernos, §6.5)', () => {
  it('as recuperadas sobre as questões do caderno de erros', () => {
    expect(recoveredPercent({ questionCount: 8, recoveredCount: 3 })).toBe(38)
    expect(recoveredPercent({ questionCount: 8, recoveredCount: 0 })).toBe(0)
  })

  it('o caderno do aluno e o vazio não têm percentual', () => {
    expect(recoveredPercent({ questionCount: 8, recoveredCount: null })).toBeNull()
    expect(recoveredPercent({ questionCount: 0, recoveredCount: 0 })).toBeNull()
  })
})

describe('notebookPermissions', () => {
  it('o de erros não se renomeia nem se apaga; reiniciar pede progresso (§2.2 e §4.5)', () => {
    const progress = { answered: 2, correct: 1, wrong: 1 }

    expect(notebookPermissions({ kind: 'weekly_errors', progress })).toEqual({
      rename: false,
      remove: false,
      reset: true,
    })
    expect(
      notebookPermissions({ kind: 'custom', progress: { answered: 0, correct: 0, wrong: 0 } }),
    ).toEqual({ rename: true, remove: true, reset: false })
  })
})

describe('resolveNotebookTab', () => {
  it('abre em "Meus cadernos" sem aba no endereço', () => {
    expect(resolveNotebookTab(undefined)).toBe('mine')
    expect(resolveNotebookTab('solved')).toBe('solved')
  })
})
