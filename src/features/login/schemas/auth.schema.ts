// schemas/auth.schema.ts

import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email({ message: 'form.errors.invalid-email' }),
  password: z.string({ message: 'form.errors.invalid-password' }).min(1),
})

export type LoginSchema = z.infer<typeof loginSchema>
