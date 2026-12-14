import { describe, expect, it } from 'vitest'

import { buildFilterSelectOptions, filterValueName } from './question-filter-options.lib'
import type { Translate } from '#/shared/types/translate.types'
import type { QuestionFilterOptions } from '../types/questions.types'

/** Um `t` que devolve a chave e os valores, para ver o que foi pedido. */
const t = ((key: string, options?: Record<string, unknown>) =>
  options
    ? `${key}${JSON.stringify(Object.fromEntries(Object.entries(options).filter(([name]) => name !== 'defaultValue')))}`
    : key) as Translate

/** Um `t` que cai no valor padrão quando há um, como a tradução ausente. */
const tWithDefault = ((key: string, options?: { defaultValue?: string }) =>
  options?.defaultValue ?? key) as Translate

const D1 = '10000000-0000-4000-8000-000000000001'
const T1 = '20000000-0000-4000-8000-000000000001'
const T2 = '20000000-0000-4000-8000-000000000002'
const S1 = '30000000-0000-4000-8000-000000000001'

const OPTIONS: QuestionFilterOptions = {
  courseId: '40000000-0000-4000-8000-000000000001',
  total: 10,
  disciplines: [{ id: D1, name: 'Português', count: 6 }],
  topics: [
    { id: T1, disciplineId: D1, name: 'Crase', count: 6 },
    { id: T2, disciplineId: '10000000-0000-4000-8000-000000000002', name: 'Crimes', count: 4 },
  ],
  subtopics: [{ id: S1, topicId: T1, name: 'Crase antes de nome', count: 2 }],
  origins: [{ id: 'past_exam', count: 3 }],
  boards: [{ id: 'Selecon', count: 3 }],
  years: [{ id: '2024', count: 3 }],
  difficulties: [{ id: 'hard', count: 10 }],
  formats: [{ id: 'caso', count: 10 }],
}

describe('buildFilterSelectOptions', () => {
  it('escreve cada opção com o nome e a contagem (regras de Questões, §3.1)', () => {
    const options = buildFilterSelectOptions(OPTIONS, {}, t)

    expect(options.disciplineId).toEqual([
      { id: D1, name: 'filters.option{"name":"Português","count":6}' },
    ])
    expect(options.difficulty[0].name).toBe('filters.option{"name":"difficulty.hard","count":10}')
    expect(options.board[0].name).toBe('filters.option{"name":"Selecon","count":3}')
    expect(options.status.map((option) => option.id)).toEqual([
      'unanswered',
      'answered',
      'correct',
      'wrong',
    ])
  })

  it('recorta assunto pela disciplina e subassunto pelo assunto (§3.2)', () => {
    expect(
      buildFilterSelectOptions(OPTIONS, { disciplineId: D1 }, t).topicId.map((o) => o.id),
    ).toEqual([T1])
    expect(buildFilterSelectOptions(OPTIONS, {}, t).subtopicId).toEqual([])
    expect(
      buildFilterSelectOptions(OPTIONS, { topicId: T1 }, t).subtopicId.map((option) => option.id),
    ).toEqual([S1])
  })
})

describe('filterValueName', () => {
  it('acha o nome da disciplina, do assunto e do subassunto nas opções', () => {
    expect(filterValueName('disciplineId', D1, OPTIONS, t)).toBe('Português')
    expect(filterValueName('subtopicId', S1, OPTIONS, t)).toBe('Crase antes de nome')
  })

  it('sem as opções, ou fora delas, nunca mostra o id', () => {
    expect(filterValueName('topicId', T1, undefined, t)).toBe('filters.loading')
    expect(filterValueName('topicId', 'outro', OPTIONS, t)).toBe('filters.unavailable')
  })

  it('traduz os valores fixos e escreve banca e ano como vêm', () => {
    expect(filterValueName('status', 'wrong', undefined, t)).toBe('status.wrong')
    expect(filterValueName('year', '2024', undefined, t)).toBe('2024')
    expect(filterValueName('format', 'novo', undefined, tWithDefault)).toBe('novo')
  })
})
