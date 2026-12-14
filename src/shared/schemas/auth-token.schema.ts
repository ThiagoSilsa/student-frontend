import { z } from 'zod'

// Types
import type { AuthTokenPayload } from '../types/auth.types'

export const authTokenPayloadSchema: z.ZodType<AuthTokenPayload> = z.object({
  sub: z.string(),
  email: z.string(),
  iat: z.number(),
  exp: z.number(),
})
