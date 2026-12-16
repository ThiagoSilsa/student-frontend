import { describe, expect, it } from 'vitest'

import { notebooksSearchSchema } from './notebooks-search.schema'

describe('notebooksSearchSchema', () => {
  it('lê a aba (regras de Cadernos, §6.1)', () => {
    expect(notebooksSearchSchema.parse({ tab: 'weekly' })).toEqual({ tab: 'weekly' })
  })

  it('a aba desconhecida some', () => {
    expect(notebooksSearchSchema.parse({ tab: 'outra' })).toEqual({ tab: undefined })
    expect(notebooksSearchSchema.parse({})).toEqual({ tab: undefined })
  })
})
