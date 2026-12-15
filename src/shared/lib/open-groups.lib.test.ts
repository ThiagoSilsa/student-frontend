import { describe, expect, it } from 'vitest'

import { openGroupIds, toggleOpenGroup } from './open-groups.lib'

const GROUPS = [
  { id: 'd1', topics: [{ id: 't1' }, { id: 't2' }] },
  { id: 'd2', topics: [{ id: 't3' }] },
  { id: 'd3', topics: [{ id: 't4' }] },
]

describe('openGroupIds (regras de Aprendizado, §2.5; de Flashcards, §2.4)', () => {
  it('sem nada no endereço, todos começam fechados', () => {
    expect(openGroupIds({ groups: GROUPS, open: undefined, topicId: undefined })).toEqual([])
  })

  it('com um assunto no endereço, abre só o grupo dele', () => {
    expect(openGroupIds({ groups: GROUPS, open: undefined, topicId: 't3' })).toEqual(['d2'])
  })

  it('um assunto que não é do curso não abre nada', () => {
    expect(openGroupIds({ groups: GROUPS, open: undefined, topicId: 'x' })).toEqual([])
  })

  it('os abertos do endereço valem, mesmo com o assunto em outro grupo', () => {
    expect(openGroupIds({ groups: GROUPS, open: ['d3', 'd1'], topicId: 't3' })).toEqual([
      'd1',
      'd3',
    ])
  })

  it('a lista vazia do endereço fecha todos, e ids de fora somem', () => {
    expect(openGroupIds({ groups: GROUPS, open: [], topicId: 't1' })).toEqual([])
    expect(openGroupIds({ groups: GROUPS, open: ['zz', 'd2'], topicId: undefined })).toEqual(['d2'])
  })
})

describe('toggleOpenGroup ', () => {
  it('abre o fechado no fim e fecha o aberto, sem mexer nos outros', () => {
    expect(toggleOpenGroup(['d1'], 'd3')).toEqual(['d1', 'd3'])
    expect(toggleOpenGroup(['d1', 'd3'], 'd1')).toEqual(['d3'])
    expect(toggleOpenGroup([], 'd2')).toEqual(['d2'])
  })
})
