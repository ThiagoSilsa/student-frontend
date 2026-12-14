import { describe, expect, it } from 'vitest'

// Constants
import { ALL_STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Mock accounts
import {
  DEMO_ACCOUNTS,
  DEMO_EMAIL_DOMAIN,
  demoUserFromAccount,
  findDemoAccountByEmail,
  isDemoEmail,
} from './demo-accounts'

describe('demo-accounts', () => {
  it('tem uma conta de aluno e uma da equipe', () => {
    expect(DEMO_ACCOUNTS.map((account) => account.profile)).toEqual(['student', 'staff'])
  })

  it('usa o domínio demo em todos os e-mails', () => {
    for (const account of DEMO_ACCOUNTS) {
      expect(account.email.endsWith(`@${DEMO_EMAIL_DOMAIN}`)).toBe(true)
    }
  })

  it('reconhece o e-mail demo sem diferenciar caixa nem espaços', () => {
    expect(isDemoEmail(`  ALUNO@${DEMO_EMAIL_DOMAIN} `)).toBe(true)
    expect(isDemoEmail('aluno@outro.com')).toBe(false)
    expect(isDemoEmail(null)).toBe(false)
  })

  it('encontra a conta pelo e-mail', () => {
    expect(findDemoAccountByEmail(`equipe@${DEMO_EMAIL_DOMAIN}`)?.profile).toBe('staff')
    expect(findDemoAccountByEmail(undefined)).toBeNull()
  })

  it('monta o usuário com papel e permissões', () => {
    const [student, staff] = DEMO_ACCOUNTS
    expect(demoUserFromAccount(student)).toMatchObject({ role: 'STUDENT', permissionCodes: [] })
    expect(demoUserFromAccount(staff).permissionCodes).toEqual(ALL_STAFF_PERMISSIONS)
  })
})
