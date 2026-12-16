import { describe, expect, it } from 'vitest'

import {
  buildFilterSelectOptions,
  filterValueName,
  filterValuesLabel,
} from './question-filter-options.lib'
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
const D2 = '10000000-0000-4000-8000-000000000002'
const T1 = '20000000-0000-4000-8000-000000000001'
const T2 = '20000000-0000-4000-8000-000000000002'
const S1 = '30000000-0000-4000-8000-000000000001'

const OPTIONS: QuestionFilterOptions = {
  courseId: '40000000-0000-4000-8000-000000000001',
  scope: 'course',
  total: 10,
  disciplines: [{ id: D1, name: 'Português', count: 6 }],
  topics: [
    { id: T1, disciplineId: D1, name: 'Crase', count: 6 },
    { id: T2, disciplineId: D2, name: 'Crimes', count: 4 },
  ],
  subtopics: [{ id: S1, topicId: T1, name: 'Crase antes de nome', count: 2 }],
  origins: [{ id: 'past_exam', count: 3 }],
  boards: [{ id: 'Selecon', count: 3 }],
  years: [{ id: '2024', count: 3 }],
  difficulties: [{ id: 'hard', count: 10 }],
  formats: [{ id: 'caso', count: 10 }],
  statuses: [],
}

describe('buildFilterSelectOptions', () => {
  it('escreve cada opção com o nome e a contagem (regras de Questões, §3.1)', () => {
    const options = buildFilterSelectOptions(OPTIONS, {}, t)

    expect(options.disciplineIds).toEqual([
      { id: D1, name: 'filters.option{"name":"Português","count":6}', muted: false },
    ])
    expect(options.difficulties[0].name).toBe('filters.option{"name":"difficulty.hard","count":10}')
    expect(options.origins[0].name).toBe('filters.option{"name":"origin.past_exam","count":3}')
    expect(options.boards[0].name).toBe('filters.option{"name":"Selecon","count":3}')
    expect(options.statuses.map((option) => option.id)).toEqual([
      'unanswered',
      'answered',
      'correct',
      'wrong',
    ])
  })

  it('junta os assuntos das disciplinas e os subassuntos dos assuntos escolhidos (§3.10)', () => {
    expect(
      buildFilterSelectOptions(OPTIONS, { disciplineIds: [D1] }, t).topicIds.map((o) => o.id),
    ).toEqual([T1])
    expect(
      buildFilterSelectOptions(OPTIONS, { disciplineIds: [D1, D2] }, t).topicIds.map((o) => o.id),
    ).toEqual([T1, T2])
    expect(buildFilterSelectOptions(OPTIONS, {}, t).subtopicIds).toEqual([])
    expect(
      buildFilterSelectOptions(OPTIONS, { topicIds: [T1, T2] }, t).subtopicIds.map((o) => o.id),
    ).toEqual([S1])
  })
})

describe('buildFilterSelectOptions com contagens de faceta (§3.14)', () => {
  it('esmaece a opção com 0, que continua na lista', () => {
    const options = buildFilterSelectOptions(
      { ...OPTIONS, boards: [...OPTIONS.boards, { id: 'IDIB', count: 0 }] },
      {},
      t,
    )

    expect(options.boards).toEqual([
      { id: 'Selecon', name: 'filters.option{"name":"Selecon","count":3}', muted: false },
      { id: 'IDIB', name: 'filters.option{"name":"IDIB","count":0}', muted: true },
    ])
  })

  it('conta a situação quando a resposta traz os números', () => {
    const options = buildFilterSelectOptions(
      {
        ...OPTIONS,
        statuses: [
          { id: 'unanswered', count: 7 },
          { id: 'answered', count: 3 },
          { id: 'correct', count: 3 },
          { id: 'wrong', count: 0 },
        ],
      },
      {},
      t,
    )

    expect(options.statuses[0]).toEqual({
      id: 'unanswered',
      name: 'filters.option{"name":"status.unanswered","count":7}',
      muted: false,
    })
    expect(options.statuses[3].muted).toBe(true)
  })

  it('sem os números da situação, mostra só o nome', () => {
    expect(buildFilterSelectOptions(OPTIONS, {}, t).statuses[0]).toEqual({
      id: 'unanswered',
      name: 'status.unanswered',
      muted: false,
    })
  })
})

describe('filterValueName', () => {
  it('acha o nome da disciplina, do assunto e do subassunto nas opções', () => {
    expect(filterValueName('disciplineIds', D1, OPTIONS, t)).toBe('Português')
    expect(filterValueName('subtopicIds', S1, OPTIONS, t)).toBe('Crase antes de nome')
  })

  it('sem as opções, ou fora delas, nunca mostra o id', () => {
    expect(filterValueName('topicIds', T1, undefined, t)).toBe('filters.loading')
    expect(filterValueName('topicIds', 'outro', OPTIONS, t)).toBe('filters.unavailable')
  })

  it('traduz os valores fixos e escreve banca e ano como vêm', () => {
    expect(filterValueName('statuses', 'wrong', undefined, t)).toBe('status.wrong')
    expect(filterValueName('origins', 'original', undefined, t)).toBe('origin.original')
    expect(filterValueName('difficulties', 'easy', undefined, t)).toBe('difficulty.easy')
    expect(filterValueName('years', '2024', undefined, t)).toBe('2024')
    expect(filterValueName('formats', 'novo', undefined, tWithDefault)).toBe('novo')
  })
})

describe('filterValuesLabel (§3.12)', () => {
  it('escreve os nomes separados por vírgula, até dois', () => {
    expect(filterValuesLabel('topicIds', [T1], OPTIONS, t)).toBe('Crase')
    expect(filterValuesLabel('topicIds', [T1, T2], OPTIONS, t)).toBe('Crase, Crimes')
  })

  it('passando de dois, mostra os dois primeiros e quantos faltam', () => {
    expect(filterValuesLabel('years', ['2025', '2024', '2023', '2022'], OPTIONS, t)).toBe(
      'filters.chip-more{"names":"2025, 2024","count":2}',
    )
  })
})
