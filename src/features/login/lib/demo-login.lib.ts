/**
 * Login local das contas demo (regras de acesso e contas, §4.2; ADR 0001).
 *
 * Quando o e-mail pertence a uma conta demo e a senha confere, esta lib monta a
 * sessão **no navegador**, sem nenhuma requisição: papel e permissões já vêm
 * da conta. O token forjado segue o formato que o app aceita (`isTokenValid`)
 * e tem expiração própria de demonstração.
 */

// Types
import type { AuthSession } from '#/shared/types/auth.types'

// Mock accounts
import { DEMO_PASSWORD, demoUserFromAccount, findDemoAccountByEmail } from '#/shared/mocks'

/** Validade do token de demonstração (12h). */
const DEMO_SESSION_TTL_SECONDS = 12 * 60 * 60

/**
 * Forja um token de sessão no formato JWT que `isTokenValid` entende.
 *
 * O token não é assinado de verdade — não há backend — mas o payload carrega o
 * que o app decodifica (`sub`, `email`, `exp`) para a sessão ser tratada como
 * qualquer outra.
 *
 * @param account Conta demo logada.
 * @returns Token de acesso sintético.
 */
function forgeDemoToken(account: { id: string; email: string }): string {
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    sub: account.id,
    email: account.email,
    iat: now,
    exp: now + DEMO_SESSION_TTL_SECONDS,
  }
  const body = btoa(JSON.stringify(payload))
  return `demo.${body}.signature`
}

/**
 * Tenta montar a sessão demo para uma credencial.
 *
 * Devolve a sessão forjada quando o e-mail é de conta demo **e** a senha
 * confere com a senha fixa; caso contrário devolve `null`.
 *
 * @param email E-mail digitado no login.
 * @param password Senha digitada no login.
 * @returns Sessão demo pronta para `auth.login`, ou `null`.
 */
export function demoSessionForCredentials(email: string, password: string): AuthSession | null {
  const account = findDemoAccountByEmail(email)
  if (!account) return null
  if (password !== DEMO_PASSWORD) return null

  return {
    accessToken: forgeDemoToken({ id: account.id, email: account.email }),
    user: demoUserFromAccount(account),
  }
}
