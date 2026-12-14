import { describe, expect, it } from 'vitest'

import { accountSearchSchema } from './account-search.schema'

describe('accountSearchSchema (regras de conta e privacidade, §2.1)', () => {
  it('aceita uma seção e descarta o resto', () => {
    expect(accountSearchSchema.parse({ section: 'subscription' })).toEqual({
      section: 'subscription',
    })
    expect(accountSearchSchema.parse({ section: 'billing' })).toEqual({ section: undefined })
  })
})
