import { describe, expect, it } from 'vitest'
import { z } from 'zod'

// Hooks
import { sectionTabSearch } from './use-section-tab'

const schema = z.object(sectionTabSearch)

describe('sectionTabSearch', () => {
  it('guarda a seção que vem como texto, e a ausente continua ausente', () => {
    expect(schema.parse({ tab: 'users' })).toEqual({ tab: 'users' })
    expect(schema.parse({})).toEqual({})
  })

  it('a seção que não é texto, como o número de ?tab=1, vira ausente em vez de derrubar a rota', () => {
    expect(schema.parse({ tab: 1 })).toEqual({ tab: undefined })
  })
})
