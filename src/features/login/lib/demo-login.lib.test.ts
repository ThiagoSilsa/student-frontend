import { describe, expect, it } from 'vitest'
import { isTokenValid, parseTokenPayload } from '#/shared/lib/auth-token'
import { DEMO_PASSWORD } from '#/shared/mocks'
import { demoSessionForCredentials } from './demo-login.lib'

describe('demo-login — demoSessionForCredentials', () => {
  it('abre a sessão do aluno com as credenciais certas (sem rede)', () => {
    const session = demoSessionForCredentials('aluno@demo.techlithy.com', DEMO_PASSWORD)

    expect(session).not.toBeNull()
    expect(session?.user.email).toBe('aluno@demo.techlithy.com')
    expect(session?.user.role).toBe('STUDENT')
    expect(session?.user.permissionCodes).toEqual([])
    expect(isTokenValid(session?.accessToken ?? null)).toBe(true)
  })

  it('abre a sessão da equipe com todas as permissões', () => {
    const session = demoSessionForCredentials('equipe@demo.techlithy.com', DEMO_PASSWORD)

    expect(session?.user.role).toBe('STAFF')
    expect(session?.user.permissionCodes.length).toBeGreaterThan(0)
  })

  it('ignora caixa e espaços no e-mail demo', () => {
    const session = demoSessionForCredentials('  ALUNO@demo.techlithy.com ', DEMO_PASSWORD)
    expect(session?.user.email).toBe('aluno@demo.techlithy.com')
  })

  it('devolve null com senha errada', () => {
    expect(demoSessionForCredentials('aluno@demo.techlithy.com', 'senha-errada')).toBeNull()
  })

  it('devolve null para e-mail que não é demo', () => {
    expect(demoSessionForCredentials('pessoa@exemplo.com', DEMO_PASSWORD)).toBeNull()
  })

  it('forja um token com o sub e o e-mail da conta', () => {
    const session = demoSessionForCredentials('equipe@demo.techlithy.com', DEMO_PASSWORD)
    const payload = parseTokenPayload(session?.accessToken ?? '')

    expect(payload?.sub).toBe('demo-staff')
    expect(payload?.email).toBe('equipe@demo.techlithy.com')
  })
})
