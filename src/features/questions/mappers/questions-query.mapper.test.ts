import { describe, expect, it } from 'vitest'

import { toPagingSearch, toQuestionFilters, toQuestionListQuery } from './questions-query.mapper'

const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const TOPIC = '3d29eb96-500f-56e2-b3c8-4c1034971378'
const NOTEBOOK = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'

describe('toQuestionFilters', () => {
  it('tira a página, o tamanho, a posição e os filtros vazios', () => {
    expect(
      toQuestionFilters({
        topicId: TOPIC,
        status: 'wrong',
        position: 4,
        page: 2,
        pageSize: 5,
        board: undefined,
      }),
    ).toEqual({ topicId: TOPIC, status: 'wrong' })
  })

  it('sem filtro, fica vazio', () => {
    expect(toQuestionFilters({})).toEqual({})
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
        filters: { status: 'unanswered', topicId: TOPIC, year: '2024' },
      },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 20,
      limit: 20,
    })

    expect([...new URLSearchParams(query).keys()]).toEqual([
      'courseId',
      'topicId',
      'year',
      'status',
      'statusAt',
      'limit',
      'offset',
    ])
    expect(new URLSearchParams(query).get('statusAt')).toBe('2026-12-14T12:00:00.000Z')
  })

  it('escapa o valor da banca', () => {
    const query = toQuestionListQuery({
      scope: { kind: 'course', courseId: COURSE, filters: { board: 'A & B' } },
      statusAt: '2026-12-14T12:00:00.000Z',
      offset: 0,
      limit: 20,
    })

    expect(query).toContain('board=A+%26+B')
  })

  it('no caderno, leva só o caderno, o instante e a página (regras de Questões, §4.8)', () => {
    const query = toQuestionListQuery({
      scope: { kind: 'notebook', notebookId: NOTEBOOK },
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
})
