import { describe, expect, it } from 'vitest'

// Config
import { BACKOFFICE_SIDEBAR_ITEMS } from '../config/backoffice-sidebar.config'

// Constants
import {
  ALL_STAFF_PERMISSIONS,
  STAFF_PERMISSIONS,
} from '#/shared/constants/staff-permissions.constant'

// Lib
import { filterBackofficeItems, isBackofficeItemActive } from './backoffice-sidebar.lib'

// Types
import type { AuthUser } from '#/shared/types/auth.types'

function staff(permissionCodes: string[]): AuthUser {
  return { id: 's1', email: 'equipe@exemplo.com', name: 'Equipe', role: 'STAFF', permissionCodes }
}

function keys(user: AuthUser | null) {
  return filterBackofficeItems(BACKOFFICE_SIDEBAR_ITEMS, user).map((item) => item.key)
}

const byKey = (key: string) => BACKOFFICE_SIDEBAR_ITEMS.find((item) => item.key === key)!

describe('filterBackofficeItems', () => {
  it('mostra tudo para a equipe com todas as permissões', () => {
    expect(keys(staff(ALL_STAFF_PERMISSIONS))).toHaveLength(BACKOFFICE_SIDEBAR_ITEMS.length)
  })

  it('mostra tudo para quem tem só a de administração', () => {
    expect(keys(staff([STAFF_PERMISSIONS.ADMIN]))).toHaveLength(BACKOFFICE_SIDEBAR_ITEMS.length)
  })

  it('recorta pela permissão: conteúdo vê painel, cursos e conteúdo', () => {
    expect(keys(staff([STAFF_PERMISSIONS.CONTENT]))).toEqual(['dashboard', 'courses', 'content'])
  })

  it('recorta pela permissão: moderação vê painel, denúncias e moderação', () => {
    expect(keys(staff([STAFF_PERMISSIONS.MODERATION]))).toEqual([
      'dashboard',
      'reports',
      'moderation',
    ])
  })

  it('mostra só o painel para a equipe sem permissão', () => {
    expect(keys(staff([]))).toEqual(['dashboard'])
  })

  it('não mostra nada para o aluno nem sem sessão', () => {
    expect(
      keys({
        id: 'a1',
        email: 'a@exemplo.com',
        name: 'Aluno',
        role: 'STUDENT',
        permissionCodes: [],
      }),
    ).toEqual([])
    expect(keys(null)).toEqual([])
  })
})

describe('isBackofficeItemActive', () => {
  it('marca o painel só no endereço exato', () => {
    expect(isBackofficeItemActive(byKey('dashboard'), '/backoffice')).toBe(true)
    expect(isBackofficeItemActive(byKey('dashboard'), '/backoffice/')).toBe(true)
    expect(isBackofficeItemActive(byKey('dashboard'), '/backoffice/courses')).toBe(false)
  })

  it('marca o item na página dele e nas que descem dela', () => {
    expect(isBackofficeItemActive(byKey('content'), '/backoffice/content')).toBe(true)
    expect(isBackofficeItemActive(byKey('content'), '/backoffice/content/questions')).toBe(true)
  })

  it('não confunde item com prefixo parecido', () => {
    expect(isBackofficeItemActive(byKey('courses'), '/backoffice/coursesX')).toBe(false)
  })
})
