import { describe, expect, it } from 'vitest'
import { authTokenPayloadSchema } from './auth-token.schema'

// ---------------------------------------------------------------------------
// authTokenPayloadSchema
// ---------------------------------------------------------------------------
describe('authTokenPayloadSchema', () => {
  it('should accept a valid token payload', () => {
    const result = authTokenPayloadSchema.safeParse({
      sub: 'user123',
      email: 'user@co.com',
      iat: 1000000,
      exp: 9999999999,
    })
    expect(result.success).toBe(true)
  })

  it('should reject missing fields', () => {
    const result = authTokenPayloadSchema.safeParse({
      sub: 'user123',
    })
    expect(result.success).toBe(false)
  })

  it('should reject wrong types', () => {
    const result = authTokenPayloadSchema.safeParse({
      sub: 'user123',
      email: 'user@co.com',
      iat: 'not-a-number',
      exp: 9999999999,
    })
    expect(result.success).toBe(false)
  })
})
