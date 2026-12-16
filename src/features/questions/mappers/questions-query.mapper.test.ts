import { describe, expect, it } from 'vitest'

import {
  toFilterOptionsQuery,
  toNotebookFilters,
  toPagingSearch,
  toQuestionFilters,
  toQuestionListQuery,
} from './questions-query.mapper'

const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const TOPIC = '3d29eb96-500f-56e2-b3c8-4c1034971378'
const NOTEBOOK = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'

describe('toQuestionFilters', () => {
  it('tira a página, o tamanho, a posição e os filtros vazios', () => {
    expect(
      toQuestionFilters({
        topicIds: [TOPIC],
        statuses: ['wrong', 'unanswered'],
        position: 4,
        page: 2,
        pageSize: 5,
        boards: undefined,
        years: [],
      }),
    ).toEqual({ topicIds: [TOPIC], statuses: ['wrong', 'unanswered'] })
  })

  it('sem filtro, fica vazio', () => {
    expect(toQuestionFilters({})).toEqual({})
  })
})

describe('toNotebookFilters (regras de Questões, §3.7)', () => {
  it('leva cada filtro em uso com todos os valores, sem os vazios', () => {
    expect(
      toNotebookFilters({ topicIds: [TOPIC], statuses: ['wrong', 'unanswered'], years: [] }),
    ).toEqual({ topicIds: [TOPIC], statuses: ['wrong', 'unanswered'] })
    expect(toNotebookFilters({})).toEqual({})
  })
})

describe('toPagingSearch (regras de Questões, §3.8)', () => {
  it('deixa de fora a página 1 e o tamanho padrão, e tira a posição', () => {
    expect(toPagingSearch({ page: 1, pageSize: 20 })).toEqual({
      page: undefined,
      pageSize: undefined,
      position: undefined,
    })
    expect(toPagingSearch({ page: 3, pageSize: 5 })).toEqual({
      page: 3,
      pageSize: 5,
      position: undefined,
    })
  })
})

describe('toQuestionListQuery', () => {
  it('leva o curso, os filtros na ordem do painel, o instante e a página', () => {
    const query = toQuestionListQuery({
      scope: {
        kind: 'course',
        courseId: COURSE,
        questionScope: 'course',
        filters: { statuses: ['unanswered', 'wrong'], topicIds: [TOPIC], years: ['2024'] },
      },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 20,
      limit: 20,
    })

    expect([...new URLSearchParams(query).keys()]).toEqual([
      'courseId',
      'topicIds',
      'years',
      'statuses',
      'statuses',
      'statusAt',
      'limit',
      'offset',
    ])
    expect(new URLSearchParams(query).get('statusAt')).toBe('2026-12-14T12:00:00.000Z')
    expect(new URLSearchParams(query).getAll('statuses')).toEqual(['unanswered', 'wrong'])
  })

  it('sem curso, não leva o curso (§2.3, D57)', () => {
    const query = toQuestionListQuery({
      scope: { kind: 'course', courseId: null, questionScope: 'all', filters: { years: ['2024'] } },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 0,
      limit: 20,
    })

    expect([...new URLSearchParams(query).keys()]).toEqual(['years', 'statusAt', 'limit', 'offset'])
  })

  it('em "Todas as questões", leva o escopo depois do curso (§3.16, D69)', () => {
    const query = toQuestionListQuery({
      scope: {
        kind: 'course',
        courseId: COURSE,
        questionScope: 'all',
        filters: { topicIds: [TOPIC] },
      },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 0,
      limit: 20,
    })

    expect([...new URLSearchParams(query).keys()]).toEqual([
      'courseId',
      'scope',
      'topicIds',
      'statusAt',
      'limit',
      'offset',
    ])
    expect(new URLSearchParams(query).get('scope')).toBe('all')
  })

  it('escapa o valor da banca', () => {
    const query = toQuestionListQuery({
      scope: {
        kind: 'course',
        courseId: COURSE,
        questionScope: 'course',
        filters: { boards: ['A & B'] },
      },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 0,
      limit: 20,
    })

    expect(query).toContain('boards=A+%26+B')
  })

  it('no caderno, leva só o caderno, o instante e a página (regras de Questões, §4.8)', () => {
    const query = toQuestionListQuery({
      scope: { kind: 'notebook', notebookId: NOTEBOOK, questionId: null, courseId: null },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 0,
      limit: 20,
    })

    expect([...new URLSearchParams(query).keys()]).toEqual([
      'notebookId',
      'statusAt',
      'limit',
      'offset',
    ])
    expect(new URLSearchParams(query).get('notebookId')).toBe(NOTEBOOK)
  })

  it('com a questão sozinha, leva também a questão (regras de Questões, §4.15)', () => {
    const query = new URLSearchParams(
      toQuestionListQuery({
        scope: { kind: 'notebook', notebookId: NOTEBOOK, questionId: NOTEBOOK, courseId: null },
        statusAt: '2026-12-14T12:00:00.000Z',
        offset: 0,
        limit: 20,
      }),
    )

    expect([...query.keys()]).toEqual(['notebookId', 'questionId', 'statusAt', 'limit', 'offset'])
  })

  it('com curso ativo, o caderno leva o curso, só para os nomes da trilha (§4.17)', () => {
    const query = new URLSearchParams(
      toQuestionListQuery({
        scope: { kind: 'notebook', notebookId: NOTEBOOK, questionId: null, courseId: 'curso-1' },
        statusAt: '2026-12-14T12:00:00.000Z',
        offset: 0,
        limit: 20,
      }),
    )

    expect(query.get('courseId')).toBe('curso-1')
    expect(query.get('notebookId')).toBe(NOTEBOOK)
  })
})

describe('toFilterOptionsQuery (regras de Questões, §3.14)', () => {
  it('leva o curso, os filtros no formato da lista e o instante', () => {
    const query = new URLSearchParams(
      toFilterOptionsQuery({
        courseId: COURSE,
        scope: 'course',
        filters: { statuses: ['wrong'], topicIds: [TOPIC, TOPIC.replace('3d', '4d')] },
        statusAt: '2026-12-14T12:00:00.000Z',
      }),
    )

    expect([...query.keys()]).toEqual(['courseId', 'topicIds', 'topicIds', 'statuses', 'statusAt'])
    expect(query.getAll('topicIds')).toEqual([TOPIC, TOPIC.replace('3d', '4d')])
    expect(query.get('statusAt')).toBe('2026-12-14T12:00:00.000Z')
  })

  it('sem filtro, leva só o curso e o instante', () => {
    expect(
      toFilterOptionsQuery({
        courseId: COURSE,
        scope: 'course',
        filters: {},
        statusAt: '2026-12-14T12:00:00.000Z',
      }),
    ).toBe(`courseId=${COURSE}&statusAt=2026-12-14T12%3A00%3A00.000Z`)
    // §2.3: sem curso, a consulta não leva o curso (D57) nem o escopo.
    expect(
      toFilterOptionsQuery({
        courseId: null,
        scope: 'all',
        filters: {},
        statusAt: '2026-12-14T12:00:00.000Z',
      }),
    ).toBe('statusAt=2026-12-14T12%3A00%3A00.000Z')
  })

  it('em "Todas as questões", leva o escopo com o curso (§3.16, D69)', () => {
    expect(
      toFilterOptionsQuery({
        courseId: COURSE,
        scope: 'all',
        filters: {},
        statusAt: '2026-12-14T12:00:00.000Z',
      }),
    ).toBe(`courseId=${COURSE}&scope=all&statusAt=2026-12-14T12%3A00%3A00.000Z`)
  })
})
