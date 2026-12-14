import { describe, expect, it } from 'vitest'

// Constants
import { STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Lib
import { canAccess, homePathFor, isStaff, isStudent } from './auth-access'

// Types
import type { AuthUser } from '../types/auth.types'

const student: AuthUser = {
  id: 's1',
  email: 'aluno@exemplo.com',
  name: 'Aluno',
  role: 'STUDENT',
  permissionCodes: [],
}

const moderator: AuthUser = {
  id: 'm1',
  email: 'mod@exemplo.com',
  name: 'Moderação',
  role: 'STAFF',
  permissionCodes: [STAFF_PERMISSIONS.MODERATION],
}

const admin: AuthUser = { ...moderator, id: 'a1', permissionCodes: [STAFF_PERMISSIONS.ADMIN] }

describe('isStaff / isStudent', () => {
  it('reconhece o papel', () => {
    expect(isStaff(moderator)).toBe(true)
    expect(isStudent(moderator)).toBe(false)
    expect(isStudent(student)).toBe(true)
  })

  it('trata a ausência de sessão como nenhum papel', () => {
    expect(isStaff(null)).toBe(false)
    expect(isStudent(undefined)).toBe(false)
  })
})

describe('canAccess', () => {
  it('libera sem requisito, mesmo sem sessão', () => {
    expect(canAccess(null, {})).toBe(true)
  })

  it('recusa sem sessão quando há requisito', () => {
    expect(canAccess(null, { roles: ['STUDENT'] })).toBe(false)
  })

  it('confere o papel', () => {
    expect(canAccess(student, { roles: ['STUDENT'] })).toBe(true)
    expect(canAccess(student, { roles: ['STAFF'] })).toBe(false)
  })

  it('libera com uma das permissões', () => {
    expect(
      canAccess(moderator, {
        permissions: [STAFF_PERMISSIONS.CONTENT, STAFF_PERMISSIONS.MODERATION],
      }),
    ).toBe(true)
    expect(canAccess(moderator, { permissions: [STAFF_PERMISSIONS.SALES] })).toBe(false)
  })

  it('exige todas as permissões de allPermissions', () => {
    expect(
      canAccess(moderator, {
        allPermissions: [STAFF_PERMISSIONS.CONTENT, STAFF_PERMISSIONS.MODERATION],
      }),
    ).toBe(false)
  })

  it('a permissão ADMIN dispensa as outras, mas não o papel', () => {
    expect(canAccess(admin, { permissions: [STAFF_PERMISSIONS.SALES] })).toBe(true)
    expect(canAccess(admin, { roles: ['STUDENT'] })).toBe(false)
  })
})

describe('homePathFor', () => {
  it('leva a equipe ao backoffice', () => {
    expect(homePathFor(moderator)).toBe('/backoffice')
  })

  it('leva o aluno ao Início', () => {
    expect(homePathFor(student)).toBe('/home')
  })

  it('sem pessoa, vai para o Início, que a guarda manda ao login', () => {
    expect(homePathFor(null)).toBe('/home')
  })
})
