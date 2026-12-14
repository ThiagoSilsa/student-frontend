// Types
import type { AuthSession, AuthUser } from '../types/auth.types'

// lib
import { isTokenValid } from '#/shared/lib/auth-token'

// Constants para as chaves usadas no sessionStorage
export const AUTH_TOKEN_KEY = 'token'
export const AUTH_USER_KEY = 'user'
export const AUTH_SESSION_ID_KEY = 'session-id'

/**
 * Checa se o código está rodando no ambiente do navegador
 * para evitar erros ao acessar `window` ou `sessionStorage` no servidor.
 */
function isBrowser() {
  return typeof window !== 'undefined'
}

/**
 * Armazena o token de autenticação e as informações do usuário na sessão do navegador.
 */
export function setAuthSession({ accessToken, user }: AuthSession) {
  if (!isBrowser()) {
    return
  }

  sessionStorage.setItem(AUTH_TOKEN_KEY, accessToken)
  sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  ensureAuthSessionId()
}

/**
 * Um id aleatório para o login. Usa o `getRandomValues`, e não o `randomUUID`,
 * porque este só existe em HTTPS e no `localhost`.
 */
function createSessionId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

/**
 * Cria a identidade do login quando a aba ainda não tem uma. O login chama, e a
 * carga da página também, para a sessão que começou antes de a identidade
 * existir.
 */
export function ensureAuthSessionId() {
  if (!isBrowser() || sessionStorage.getItem(AUTH_SESSION_ID_KEY)) {
    return
  }

  sessionStorage.setItem(AUTH_SESSION_ID_KEY, createSessionId())
}

/**
 * A identidade do login, que diz quais abas são da mesma entrada da pessoa. Ela
 * nasce no primeiro login da aba e se mantém na troca de empresa e nas
 * atualizações da sessão. Passa para as abas que os links internos abrem, junto
 * com o resto do `sessionStorage`, e some no logout. O aviso de saída a usa
 * para alcançar só as abas da mesma entrada: outra aba pode estar com outra
 * conta.
 */
export function getAuthSessionId() {
  if (!isBrowser()) {
    return null
  }

  return sessionStorage.getItem(AUTH_SESSION_ID_KEY)
}

/**
 * Guarda só o token, sem tocar na pessoa.
 *
 * Existe para a troca de empresa: o token novo precisa valer **antes** de os
 * detalhes serem lidos, porque é ele que recorta cargo, permissões e unidades
 * pela empresa escolhida. Gravar junto a pessoa incompleta que a rota devolve
 * faria as telas protegidas recusarem acesso até os detalhes chegarem.
 *
 * @param accessToken Token da sessão nova.
 */
export function setAuthToken(accessToken: string) {
  if (!isBrowser()) {
    return
  }

  sessionStorage.setItem(AUTH_TOKEN_KEY, accessToken)
}

/**
 * Recupera o token de autenticação da sessão do navegador.
 */
export function getAuthToken() {
  if (!isBrowser()) {
    return null
  }

  return sessionStorage.getItem(AUTH_TOKEN_KEY)
}

/**
 * Recupera as informações do usuário da sessão do navegador.
 */
export function getAuthUser(): AuthUser | null {
  if (!isBrowser()) {
    return null
  }

  const value = sessionStorage.getItem(AUTH_USER_KEY)
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value) as AuthUser
  } catch {
    return null
  }
}

/**
 * Recupera a sessao persistida se o token atual for valido.
 * Se o token for inválido ou não existir, retorna null e limpa a sessão.
 */
export function getStoredAuthSession(): AuthSession | null {
  const token = getAuthToken()
  if (!token || !isTokenValid(token)) {
    return null
  }

  const user = getAuthUser()
  if (!user) {
    return null
  }

  return {
    accessToken: token,
    user,
  }
}

/**
 * Limpa a sessão de autenticação, removendo o token e as informações do usuário.
 */
export function clearAuthSession() {
  if (!isBrowser()) {
    return
  }

  sessionStorage.removeItem(AUTH_TOKEN_KEY)
  sessionStorage.removeItem(AUTH_USER_KEY)
  sessionStorage.removeItem(AUTH_SESSION_ID_KEY)
}

/**
 * Verifica se o usuário está autenticado, ou seja, se possui um token válido.
 */
export function isAuthenticated() {
  return !!getStoredAuthSession()
}
