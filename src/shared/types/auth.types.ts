/**
 * Tipos da sessão de autenticação.
 *
 * O produto tem dois papéis (plano/PRODUTO.md, seção 2): o aluno, que usa a
 * área do aluno, e a equipe, que usa o backoffice. As permissões recortam o
 * menu e as telas do backoffice.
 */

/** O papel da pessoa na plataforma. */
export type AuthRole = 'STUDENT' | 'STAFF'

/** O contexto de autenticação exposto por `useAuth`. */
export type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isReady: boolean
  login: (session: AuthSession) => void
  logout: () => void
}

/** A sessão devolvida pelo login. */
export interface AuthSession {
  accessToken: string
  user: AuthUser
}

/** O payload esperado depois de decodificar o token JWT. */
export type AuthTokenPayload = {
  sub: string
  email: string
  iat: number
  exp: number
}

/** A pessoa da sessão. */
export interface AuthUser {
  id: string
  email: string
  name: string
  role: AuthRole
  /** As permissões da equipe; vazio para o aluno. */
  permissionCodes: string[]
  photo?: string
}

/** Requisitos de acesso de uma rota ou de um item de menu. */
export type AccessRequirements = {
  /** Os papéis que liberam; basta um. */
  roles?: AuthRole[]
  /** As permissões das quais basta uma. */
  permissions?: string[]
  /** As permissões que precisam estar todas presentes. */
  allPermissions?: string[]
}
