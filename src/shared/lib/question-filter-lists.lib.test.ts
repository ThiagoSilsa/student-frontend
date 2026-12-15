import { describe, expect, it } from 'vitest'

// Lib
import {
  appendQuestionFilterQuery,
  hasLegacyQuestionFilterNames,
  isQuestionFilterName,
  readQuestionFilterQuery,
  toFilterList,
  toQuestionFilterLists,
  withoutLegacyQuestionFilterNames,
} from './question-filter-lists.lib'

describe('toFilterList (regras de Questões, §3.11)', () => {
  it('faz do valor único uma lista de um', () => {
    expect(toFilterList('a')).toEqual(['a'])
    expect(toFilterList(2026)).toEqual(['2026'])
  })

  it('tira vazios, o que não é texto nem número e as repetições', () => {
    expect(toFilterList(['a', '', '  ', null, { x: 1 }, 'b', 'a', Number.NaN])).toEqual(['a', 'b'])
    expect(toFilterList(undefined)).toEqual([])
    expect(toFilterList([])).toEqual([])
  })
})

describe('toQuestionFilterLists', () => {
  it('lê o formato antigo, no singular e com um valor (§3.11)', () => {
    expect(toQuestionFilterLists({ topicId: 't1', difficulty: 'hard', year: 2025 })).toEqual({
      topicIds: ['t1'],
      years: ['2025'],
      difficulties: ['hard'],
    })
  })

  it('junta o nome antigo e o novo do mesmo filtro, sem repetir', () => {
    expect(toQuestionFilterLists({ topicIds: ['t1', 't2'], topicId: 't1' })).toEqual({
      topicIds: ['t1', 't2'],
    })
  })

  it('tira o que não é filtro e o filtro sem valor, e segue a ordem do painel', () => {
    const lists = toQuestionFilterLists({
      statuses: ['wrong'],
      notebookId: 'x',
      boards: [],
      disciplineIds: 'd1',
    })

    expect(lists).toEqual({ disciplineIds: ['d1'], statuses: ['wrong'] })
    expect(Object.keys(lists)).toEqual(['disciplineIds', 'statuses'])
  })
})

describe('isQuestionFilterName', () => {
  it('reconhece os nomes novos e os antigos, e só eles', () => {
    expect(isQuestionFilterName('topicIds')).toBe(true)
    expect(isQuestionFilterName('topicId')).toBe(true)
    expect(isQuestionFilterName('courseId')).toBe(false)
    expect(isQuestionFilterName('toString')).toBe(false)
  })
})

describe('hasLegacyQuestionFilterNames', () => {
  it('acha o nome antigo no endereço, e só ele', () => {
    expect(hasLegacyQuestionFilterNames({ topicId: 'x', page: 2 })).toBe(true)
    expect(hasLegacyQuestionFilterNames({ topicIds: ['x'], page: 2 })).toBe(false)
    expect(hasLegacyQuestionFilterNames({})).toBe(false)
  })

  it('tira os nomes antigos e mantém o resto', () => {
    expect(
      withoutLegacyQuestionFilterNames({ topicId: 'x', topicIds: ['x'], year: 2025, page: 2 }),
    ).toEqual({ topicIds: ['x'], page: 2 })
  })
})

describe('consulta (ADR 0002, adendo de 2026-12-15)', () => {
  it('repete o nome para cada valor, na ordem do painel', () => {
    const query = new URLSearchParams('courseId=c')
    appendQuestionFilterQuery(query, { statuses: ['wrong', 'unanswered'], topicIds: ['t1'] })

    expect(query.toString()).toBe('courseId=c&topicIds=t1&statuses=wrong&statuses=unanswered')
  })

  it('lê de volta só os nomes do contrato, sem vazios nem repetidos', () => {
    const query = new URLSearchParams(
      'courseId=c&topicIds=t1&topicIds=t2&topicIds=t1&boards=&topicId=antigo&statuses=wrong',
    )

    expect(readQuestionFilterQuery(query)).toEqual({
      topicIds: ['t1', 't2'],
      statuses: ['wrong'],
    })
  })
})
