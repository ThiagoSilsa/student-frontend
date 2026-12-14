import { describe, expect, it } from 'vitest'

import {
  changeQuestionFilter,
  keepFiltersOfCourse,
  listActiveQuestionFilters,
  subtopicsOf,
  topicsOf,
} from './question-filters.lib'
import type { QuestionFilterOptions } from '../types/questions.types'

const D1 = '10000000-0000-4000-8000-000000000001'
const D2 = '10000000-0000-4000-8000-000000000002'
const T1 = '20000000-0000-4000-8000-000000000001'
const T2 = '20000000-0000-4000-8000-000000000002'
const S1 = '30000000-0000-4000-8000-000000000001'

const OPTIONS: QuestionFilterOptions = {
  courseId: '40000000-0000-4000-8000-000000000001',
  total: 10,
  disciplines: [
    { id: D1, name: 'Português', count: 6 },
    { id: D2, name: 'Penal', count: 4 },
  ],
  topics: [
    { id: T1, disciplineId: D1, name: 'Crase', count: 6 },
    { id: T2, disciplineId: D2, name: 'Crimes', count: 4 },
  ],
  subtopics: [{ id: S1, topicId: T1, name: 'Crase antes de nome', count: 2 }],
  origins: [{ id: 'original', count: 10 }],
  boards: [{ id: 'Selecon', count: 3 }],
  years: [{ id: '2024', count: 3 }],
  difficulties: [{ id: 'easy', count: 10 }],
  formats: [{ id: 'caso', count: 10 }],
}

describe('listActiveQuestionFilters', () => {
  it('lista os filtros com valor, na ordem do painel (regras de Questões, §3.1)', () => {
    expect(listActiveQuestionFilters({ status: 'wrong', topicId: T1, board: undefined })).toEqual([
      'topicId',
      'status',
    ])
    expect(listActiveQuestionFilters({})).toEqual([])
  })
})

describe('topicsOf / subtopicsOf', () => {
  it('recorta os assuntos pela disciplina e os subassuntos pelo assunto (§3.2)', () => {
    expect(topicsOf(OPTIONS, D2).map((topic) => topic.id)).toEqual([T2])
    expect(topicsOf(OPTIONS, undefined)).toHaveLength(2)
    expect(subtopicsOf(OPTIONS, T1).map((subtopic) => subtopic.id)).toEqual([S1])
    expect(subtopicsOf(OPTIONS, undefined)).toEqual([])
  })
})

describe('changeQuestionFilter', () => {
  it('outra disciplina tira o assunto e o subassunto que não são dela (§3.2)', () => {
    expect(
      changeQuestionFilter(
        { topicId: T1, subtopicId: S1, status: 'wrong' },
        'disciplineId',
        D2,
        OPTIONS,
      ),
    ).toEqual({ disciplineId: D2, status: 'wrong' })
  })

  it('a disciplina do próprio assunto mantém os dois', () => {
    expect(
      changeQuestionFilter({ topicId: T1, subtopicId: S1 }, 'disciplineId', D1, OPTIONS),
    ).toEqual({ disciplineId: D1, topicId: T1, subtopicId: S1 })
  })

  it('outro assunto, ou nenhum, tira o subassunto', () => {
    expect(changeQuestionFilter({ topicId: T1, subtopicId: S1 }, 'topicId', T2, OPTIONS)).toEqual({
      topicId: T2,
    })
    expect(
      changeQuestionFilter({ topicId: T1, subtopicId: S1 }, 'topicId', undefined, OPTIONS),
    ).toEqual({})
  })

  it('"Todos" tira o filtro, e sem as opções a dependência não é conferida', () => {
    expect(changeQuestionFilter({ board: 'Selecon' }, 'board', undefined, OPTIONS)).toEqual({})
    expect(changeQuestionFilter({ topicId: T1 }, 'disciplineId', D2, undefined)).toEqual({
      disciplineId: D2,
    })
  })
})

describe('keepFiltersOfCourse', () => {
  it('tira o valor que o curso não tem e mantém o resto (§3.5)', () => {
    expect(
      keepFiltersOfCourse(
        { disciplineId: D1, board: 'Cebraspe', year: '2024', status: 'unanswered' },
        OPTIONS,
      ),
    ).toEqual({ disciplineId: D1, year: '2024', status: 'unanswered' })
  })

  it('tira o subassunto quando o assunto saiu', () => {
    expect(
      keepFiltersOfCourse(
        { topicId: '20000000-0000-4000-8000-000000000009', subtopicId: S1 },
        OPTIONS,
      ),
    ).toEqual({})
  })

  it('devolve o mesmo objeto quando nada sai', () => {
    const filters = { topicId: T1, difficulty: 'easy' as const }

    expect(keepFiltersOfCourse(filters, OPTIONS)).toBe(filters)
  })
})
