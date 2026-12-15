import { describe, expect, it } from 'vitest'

import { openGroupsSearchField } from './open-groups-search.schema'

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e'

describe('openGroupsSearchField', () => {
  it('guarda os uuids, sem repetir, e tira o resto', () => {
    expect(openGroupsSearchField.parse([ID, 'x', 3, ID])).toEqual([ID])
    expect(openGroupsSearchField.parse([])).toEqual([])
  })

  it('o que não é lista, ou é lista grande demais, some', () => {
    expect(openGroupsSearchField.parse('d1')).toBeUndefined()
    expect(openGroupsSearchField.parse(Array.from({ length: 51 }, () => ID))).toBeUndefined()
    expect(openGroupsSearchField.parse(undefined)).toBeUndefined()
  })
})
