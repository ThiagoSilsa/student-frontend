import { describe, expect, it } from 'vitest'

import {
  effectiveQuestionScope,
  filtersForScopeChange,
  hasSystemDiscipline,
  notebookCourseId,
  scopeFiltersAction,
  unknownDisciplineIds,
} from './question-scope.lib'

const COURSE = '40000000-0000-4000-8000-000000000001'
const SECTION = '10000000-0000-4000-8000-000000000001'
const SYSTEM = '10000000-0000-4000-8000-000000000002'
const OTHER = '10000000-0000-4000-8000-000000000003'
const T1 = '20000000-0000-4000-8000-000000000001'

/** As opções com estas disciplinas. */
const withDisciplines = (...ids: string[]) => ({
  disciplines: ids.map((id) => ({ id, name: id, count: 1 })),
})

describe('effectiveQuestionScope (regras de Questões, §2.4)', () => {
  it('com curso, o do endereço, ou "Meu curso" sem ele', () => {
    expect(effectiveQuestionScope(COURSE, undefined)).toBe('course')
    expect(effectiveQuestionScope(COURSE, 'all')).toBe('all')
    expect(effectiveQuestionScope(COURSE, 'course')).toBe('course')
  })

  it('sem curso, só o catálogo inteiro', () => {
    expect(effectiveQuestionScope(null, undefined)).toBe('all')
    expect(effectiveQuestionScope(null, 'course')).toBe('all')
  })
})

describe('notebookCourseId (§3.16; regras de Cadernos, §3.5)', () => {
  it('em "Todas", o caderno é do catálogo inteiro; em "Meu curso", do curso', () => {
    expect(notebookCourseId(COURSE, 'all')).toBeNull()
    expect(notebookCourseId(COURSE, 'course')).toBe(COURSE)
    expect(notebookCourseId(null, 'all')).toBeNull()
  })
})

describe('filtersForScopeChange (§3.16)', () => {
  it('tira a disciplina e mantém o resto', () => {
    expect(
      filtersForScopeChange({ disciplineIds: [SECTION], topicIds: [T1], statuses: ['wrong'] }),
    ).toEqual({ topicIds: [T1], statuses: ['wrong'] })
  })

  it('sem disciplina, devolve o mesmo objeto', () => {
    const filters = { topicIds: [T1] }
    expect(filtersForScopeChange(filters)).toBe(filters)
    const empty = {}
    expect(filtersForScopeChange(empty)).toBe(empty)
  })
})

describe('unknownDisciplineIds e hasSystemDiscipline (§3.15 e §3.16)', () => {
  it('lista as disciplinas do endereço que o recorte não tem', () => {
    const options = withDisciplines(SECTION)
    expect(unknownDisciplineIds({ disciplineIds: [SECTION, SYSTEM, OTHER] }, options)).toEqual([
      SYSTEM,
      OTHER,
    ])
    expect(unknownDisciplineIds({ disciplineIds: [SECTION] }, options)).toEqual([])
    expect(unknownDisciplineIds({}, options)).toEqual([])
  })

  it('diz se alguma é disciplina do sistema', () => {
    const catalog = withDisciplines(SYSTEM)
    expect(hasSystemDiscipline([SYSTEM, OTHER], catalog)).toBe(true)
    expect(hasSystemDiscipline([OTHER], catalog)).toBe(false)
    expect(hasSystemDiscipline([], catalog)).toBe(false)
  })
})

describe('scopeFiltersAction (§3.5, §3.15 e §3.16)', () => {
  const filters = { disciplineIds: [SYSTEM], topicIds: [T1] }
  const kept = { topicIds: [T1] }

  it('com uma disciplina desconhecida, espera as opções de "Todas"', () => {
    expect(
      scopeFiltersAction({
        filters,
        unknownIds: [SYSTEM],
        catalogOptions: undefined,
        catalogFailed: false,
        kept,
      }),
    ).toEqual({ kind: 'wait' })
  })

  it('a disciplina do sistema leva a "Todas", com os filtros (endereço antigo)', () => {
    expect(
      scopeFiltersAction({
        filters,
        unknownIds: [SYSTEM],
        catalogOptions: withDisciplines(SYSTEM),
        catalogFailed: false,
        kept,
      }),
    ).toEqual({ kind: 'show-all' })
  })

  it('o id que não é do sistema sai, como antes', () => {
    expect(
      scopeFiltersAction({
        filters: { ...filters, disciplineIds: [OTHER] },
        unknownIds: [OTHER],
        catalogOptions: withDisciplines(SYSTEM),
        catalogFailed: false,
        kept,
      }),
    ).toEqual({ kind: 'keep', filters: kept })
  })

  it('se as opções de "Todas" falharam, a disciplina sai, sem travar', () => {
    expect(
      scopeFiltersAction({
        filters,
        unknownIds: [SYSTEM],
        catalogOptions: undefined,
        catalogFailed: true,
        kept,
      }),
    ).toEqual({ kind: 'keep', filters: kept })
  })

  it('sem nada desconhecido, grava só o que mudou', () => {
    const same = { topicIds: [T1] }
    expect(
      scopeFiltersAction({
        filters: same,
        unknownIds: [],
        catalogOptions: undefined,
        catalogFailed: false,
        kept: same,
      }),
    ).toEqual({ kind: 'none' })
    expect(
      scopeFiltersAction({
        filters: same,
        unknownIds: [],
        catalogOptions: undefined,
        catalogFailed: false,
        kept: {},
      }),
    ).toEqual({ kind: 'keep', filters: {} })
  })
})
