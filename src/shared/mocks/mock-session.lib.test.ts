import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import { demoUserFromAccount, findDemoAccountByEmail } from './mock-accounts/demo-accounts'
import { getActiveDemoAccount, isDemoUser, isMockSession } from './mock-session.lib'

function demoSession(email: string): void {
  const account = findDemoAccountByEmail(email)
  if (!account) throw new Error(`conta demo não encontrada: ${email}`)
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
}

function realSession(): void {
  setAuthSession({
    accessToken: 'token-real',
    user: {
      id: 'real-1',
      email: 'real@empresa.com',
      name: 'Pessoa Real',
      role: 'STUDENT',
      permissionCodes: [],
    },
  })
}

describe('mock-session — isDemoUser', () => {
  it('é false para usuário nulo/indefinido', () => {
    expect(isDemoUser(null)).toBe(false)
    expect(isDemoUser(undefined)).toBe(false)
  })

  it('é true para e-mail de conta demo', () => {
    expect(isDemoUser({ email: 'aluno@demo.techlithy.com' })).toBe(true)
  })

  it('é false para usuário comum', () => {
    expect(isDemoUser({ email: 'real@empresa.com' })).toBe(false)
  })
})

describe('mock-session — isMockSession/getActiveDemoAccount', () => {
  beforeEach(() => {
    clearAuthSession()
  })

  afterEach(() => {
    clearAuthSession()
  })

  it('é false sem sessão guardada', () => {
    expect(isMockSession()).toBe(false)
    expect(getActiveDemoAccount()).toBeNull()
  })

  it('é true quando a sessão guardada é de conta demo', () => {
    demoSession('equipe@demo.techlithy.com')
    expect(isMockSession()).toBe(true)
    expect(getActiveDemoAccount()?.profile).toBe('staff')
  })

  it('é false quando a sessão guardada é de usuário real', () => {
    realSession()
    expect(isMockSession()).toBe(false)
    expect(getActiveDemoAccount()).toBeNull()
  })

  it('deixa de ser mock após limpar a sessão (logout sem reload)', () => {
    demoSession('aluno@demo.techlithy.com')
    expect(isMockSession()).toBe(true)

    clearAuthSession()
    expect(isMockSession()).toBe(false)
  })
})
