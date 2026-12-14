/**
 * Detecção da sessão mock (sessão de demonstração ativa).
 *
 * O `BaseController` pergunta `isMockSession()` antes de cada requisição: quando
 * o usuário guardado na sessão é uma conta demo, a chamada é respondida pelo
 * router de mocks e nenhum `fetch` sai. A detecção é pelo e-mail da conta demo
 * (ADR §1) — sem depender de flag de ambiente ou de URL.
 */

// Lib
import { getAuthUser } from '#/shared/lib/auth-storage'

// Types
import type { AuthUser } from '#/shared/types/auth.types'

// Mock accounts
import { findDemoAccountByEmail, isDemoEmail } from './mock-accounts/demo-accounts'
import type { DemoAccount } from './mock-accounts/demo-accounts'

/** Indica se um usuário é conta demo (por e-mail). */
export function isDemoUser(user: Pick<AuthUser, 'email'> | null | undefined): boolean {
  return isDemoEmail(user?.email)
}

/**
 * Indica se a sessão atual é de demonstração.
 *
 * Lê o usuário guardado na sessão a cada chamada — sem cache — para nunca
 * responder com um resultado velho depois de um login/logout sem recarregar.
 */
export function isMockSession(): boolean {
  return isDemoUser(getAuthUser())
}

/**
 * Devolve a conta demo da sessão atual, ou `null` fora do modo de demonstração.
 *
 * Útil para o login local (ticket 04) e para domínios que precisam do perfil da
 * conta logada (ex.: a home por perfil).
 */
export function getActiveDemoAccount(): DemoAccount | null {
  const user = getAuthUser()
  if (!isDemoUser(user)) return null
  return findDemoAccountByEmail(user?.email)
}
