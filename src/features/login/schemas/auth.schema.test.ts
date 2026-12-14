import { describe, expect, it } from 'vitest'
import { loginSchema } from './auth.schema'

// ---------------------------------------------------------------------------
// loginSchema — validacao do formulario de login
// ---------------------------------------------------------------------------
describe('loginSchema', () => {
  describe('email', () => {
    it('should accept a valid email', () => {
      const result = loginSchema.safeParse({ email: 'user@company.com', password: '123456' })
      expect(result.success).toBe(true)
    })

    it('should reject empty email', () => {
      const result = loginSchema.safeParse({ email: '', password: '123456' })
      expect(result.success).toBe(false)
    })

    it('should reject invalid email format', () => {
      const result = loginSchema.safeParse({ email: 'not-an-email', password: '123456' })
      expect(result.success).toBe(false)
    })
  })

  describe('password', () => {
    it('should accept a non-empty password', () => {
      const result = loginSchema.safeParse({ email: 'user@company.com', password: 'abc123' })
      expect(result.success).toBe(true)
    })

    it('should reject empty password', () => {
      const result = loginSchema.safeParse({ email: 'user@company.com', password: '' })
      expect(result.success).toBe(false)
    })
  })
})
