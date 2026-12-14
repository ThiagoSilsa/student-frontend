import type { AuthUser } from '#/shared/types/auth.types'
import type { LoginSchema } from '../schemas/auth.schema'

/** O corpo do `POST /auth/login`: e-mail e senha. */
export type LoginRequest = LoginSchema

/** A sessão aberta pelo login. */
export interface LoginResponse {
  accessToken: string
  tokenType?: string
  expiresIn?: number
  user: AuthUser
}

export type UseLoginHandlersReturn = {
  handleSubmit: (values: LoginSchema) => Promise<void>
  isSubmitting: boolean

  /** A sessão abriu e a tela está se dissolvendo antes de ir para a área. */
  isLeaving: boolean
  authError: string | null
  clearAuthError: () => void
}
