import { describe, expect, it } from 'vitest'

import {
  changeQuestionFilter,
  keepFiltersOfCourse,
  listActiveQuestionFilters,
  sameFilters,
  subtopicsOf,
  topicsOf,
} from './question-filters.lib'
import type { QuestionFilterOptions } from '../types/questions.types'

// Duas disciplinas (Constitucional e Administrativo), com dois assuntos cada.
const D1 = '10000000-0000-4000-8000-000000000001'
const D2 = '10000000-0000-4000-8000-000000000002'
const T1 = '20000000-0000-4000-8000-000000000001'
const T2 = '20000000-0000-4000-8000-000000000002'
const T3 = '20000000-0000-4000-8000-000000000003'
const T4 = '20000000-0000-4000-8000-000000000004'
const S1 = '30000000-0000-4000-8000-000000000001'
const S2 = '30000000-0000-4000-8000-000000000002'
const S3 = '30000000-0000-4000-8000-000000000003'

const OPTIONS: QuestionFilterOptions = {
  courseId: '40000000-0000-4000-8000-000000000001',
  scope: 'course',
  total: 10,
  disciplines: [
    { id: D1, name: 'Constitucional', count: 6 },
    { id: D2, name: 'Administrativo', count: 4 },
  ],
  topics: [
    { id: T1, disciplineId: D1, name: 'Art. 5º', count: 3 },
    { id: T2, disciplineId: D1, name: 'Art. 144', count: 3 },
    { id: T3, disciplineId: D2, name: 'Atos', count: 2 },
    { id: T4, disciplineId: D2, name: 'Poderes', count: 2 },
  ],
  subtopics: [
    { id: S1, topicId: T1, name: 'Remédios', count: 2 },
    { id: S2, topicId: T2, name: 'Guardas', count: 1 },
    { id: S3, topicId: T3, name: 'Elementos', count: 2 },
  ],
  origins: [{ id: 'original', count: 10 }],
  boards: [
    { id: 'Selecon', count: 3 },
    { id: 'IDIB', count: 2 },
  ],
  years: [{ id: '2024', count: 3 }],
  difficulties: [
    { id: 'easy', count: 6 },
    { id: 'hard', count: 4 },
  ],
  formats: [{ id: 'caso', count: 10 }],
  statuses: [],
}

describe('listActiveQuestionFilters', () => {
  it('lista os filtros com algum valor, na ordem do painel (regras de Questões, §3.12)', () => {
    expect(
      listActiveQuestionFilters({ statuses: ['wrong', 'unanswered'], topicIds: [T1], boards: [] }),
    ).toEqual(['topicIds', 'statuses'])
    expect(listActiveQuestionFilters({})).toEqual([])
  })
})

describe('topicsOf / subtopicsOf (§3.10)', () => {
  it('junta os assuntos das disciplinas escolhidas; sem disciplina, todos', () => {
    expect(topicsOf(OPTIONS, [D2]).map((topic) => topic.id)).toEqual([T3, T4])
    expect(topicsOf(OPTIONS, [D1, D2]).map((topic) => topic.id)).toEqual([T1, T2, T3, T4])
    expect(topicsOf(OPTIONS, undefined)).toHaveLength(4)
    expect(topicsOf(OPTIONS, [])).toHaveLength(4)
  })

  it('junta os subassuntos dos assuntos escolhidos; sem assunto, nenhum', () => {
    expect(subtopicsOf(OPTIONS, [T1, T3]).map((subtopic) => subtopic.id)).toEqual([S1, S3])
    expect(subtopicsOf(OPTIONS, undefined)).toEqual([])
    expect(subtopicsOf(OPTIONS, [])).toEqual([])
  })
})

describe('changeQuestionFilter (§3.10 e §3.13)', () => {
  it('acrescentar uma disciplina não tira nada', () => {
    expect(
      changeQuestionFilter(
        { disciplineIds: [D1], topicIds: [T1], subtopicIds: [S1] },
        'disciplineIds',
        [D1, D2],
        OPTIONS,
      ),
    ).toEqual({ disciplineIds: [D1, D2], topicIds: [T1], subtopicIds: [S1] })
  })

  it('tirar uma disciplina tira os assuntos dela e os subassuntos deles', () => {
    expect(
      changeQuestionFilter(
        { disciplineIds: [D1, D2], topicIds: [T1, T3], subtopicIds: [S1, S3], statuses: ['wrong'] },
        'disciplineIds',
        [D2],
        OPTIONS,
      ),
    ).toEqual({ disciplineIds: [D2], topicIds: [T3], subtopicIds: [S3], statuses: ['wrong'] })
  })

  it('tirar a última disciplina não tira os assuntos: todos voltam a ser oferecidos', () => {
    expect(
      changeQuestionFilter(
        { disciplineIds: [D1], topicIds: [T1], subtopicIds: [S1] },
        'disciplineIds',
        [],
        OPTIONS,
      ),
    ).toEqual({ topicIds: [T1], subtopicIds: [S1] })
  })

  it('escolher a primeira disciplina não tira assuntos: a disciplina deles entra (§3.13)', () => {
    // Crase (T1, de D1) escolhida sem disciplina; escolher D2 deixa D2 e D1, e T1 fica.
    expect(
      changeQuestionFilter(
        { topicIds: [T1, T3], subtopicIds: [S1] },
        'disciplineIds',
        [D2],
        OPTIONS,
      ),
    ).toEqual({ disciplineIds: [D2, D1], topicIds: [T1, T3], subtopicIds: [S1] })
  })

  it('depois disso, tirar a disciplina do assunto tira o assunto (§3.13)', () => {
    expect(
      changeQuestionFilter(
        { disciplineIds: [D2, D1], topicIds: [T1], subtopicIds: [S1] },
        'disciplineIds',
        [D2],
        OPTIONS,
      ),
    ).toEqual({ disciplineIds: [D2] })
  })

  it('tirar duas disciplinas de uma vez tira os assuntos das duas', () => {
    expect(
      changeQuestionFilter(
        { disciplineIds: [D1, D2, '10000000-0000-4000-8000-000000000003'], topicIds: [T1, T3] },
        'disciplineIds',
        ['10000000-0000-4000-8000-000000000003'],
        OPTIONS,
      ),
    ).toEqual({ disciplineIds: ['10000000-0000-4000-8000-000000000003'] })
  })

  it('tirar um assunto tira os subassuntos dele; tirar o último tira todos', () => {
    expect(
      changeQuestionFilter(
        { topicIds: [T1, T2], subtopicIds: [S1, S2] },
        'topicIds',
        [T2],
        OPTIONS,
      ),
    ).toEqual({ topicIds: [T2], subtopicIds: [S2] })
    expect(
      changeQuestionFilter({ topicIds: [T1], subtopicIds: [S1] }, 'topicIds', [], OPTIONS),
    ).toEqual({})
  })

  it('a lista vazia tira o filtro, e os valores repetidos entram uma vez', () => {
    expect(changeQuestionFilter({ boards: ['Selecon'] }, 'boards', [], OPTIONS)).toEqual({})
    expect(changeQuestionFilter({}, 'years', ['2024', '2024'], OPTIONS)).toEqual({
      years: ['2024'],
    })
  })

  it('sem as opções, a dependência não é conferida', () => {
    expect(changeQuestionFilter({ topicIds: [T1] }, 'disciplineIds', [D2], undefined)).toEqual({
      disciplineIds: [D2],
      topicIds: [T1],
    })
  })
})

describe('keepFiltersOfCourse (§3.5)', () => {
  it('tira a disciplina de antes da D66 (a do sistema), que não é do edital, e mantém o assunto (§3.15)', () => {
    const systemDiscipline = '10000000-0000-4000-8000-0000000000aa'
    expect(
      keepFiltersOfCourse({ disciplineIds: [systemDiscipline], topicIds: [T1] }, OPTIONS),
    ).toEqual({ topicIds: [T1] })
  })

  it('tira só o valor que o curso não tem e mantém o resto', () => {
    expect(
      keepFiltersOfCourse(
        {
          disciplineIds: [D1, '10000000-0000-4000-8000-000000000009'],
          boards: ['Cebraspe', 'IDIB'],
          years: ['2024'],
          statuses: ['unanswered', 'wrong'],
        },
        OPTIONS,
      ),
    ).toEqual({
      disciplineIds: [D1],
      boards: ['IDIB'],
      years: ['2024'],
      statuses: ['unanswered', 'wrong'],
    })
  })

  it('tira o filtro que fica sem valor e o subassunto cujo assunto saiu', () => {
    expect(
      keepFiltersOfCourse(
        {
          topicIds: ['20000000-0000-4000-8000-000000000009'],
          subtopicIds: [S1],
          boards: ['Cebraspe'],
        },
        OPTIONS,
      ),
    ).toEqual({})
  })

  it('com disciplina, o assunto de outra disciplina traz a disciplina dele (§3.13)', () => {
    expect(
      keepFiltersOfCourse({ disciplineIds: [D2], topicIds: [T1], subtopicIds: [S1] }, OPTIONS),
    ).toEqual({ disciplineIds: [D2, D1], topicIds: [T1], subtopicIds: [S1] })
  })

  it('tira o subassunto sem o assunto dele escolhido (§3.10)', () => {
    expect(keepFiltersOfCourse({ topicIds: [T2], subtopicIds: [S1, S2] }, OPTIONS)).toEqual({
      topicIds: [T2],
      subtopicIds: [S2],
    })
  })

  it('devolve o mesmo objeto quando nada sai', () => {
    const filters = { topicIds: [T1, T3], difficulties: ['easy' as const, 'hard' as const] }

    expect(keepFiltersOfCourse(filters, OPTIONS)).toBe(filters)
  })
})

describe('sameFilters', () => {
  it('compara valor a valor, na ordem', () => {
    expect(sameFilters({ topicIds: [T1] }, { topicIds: [T1], boards: [] })).toBe(true)
    expect(sameFilters({ topicIds: [T1, T2] }, { topicIds: [T2, T1] })).toBe(false)
    expect(sameFilters({}, { years: ['2024'] })).toBe(false)
  })
})
