// Constants
import { STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Types
import type { AccessRequirements, AuthUser } from '../types/auth.types'

/** Indica se a pessoa é da equipe (entra no backoffice). */
export function isStaff(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  return user?.role === 'STAFF'
}

/** Indica se a pessoa é aluno (entra na área do aluno). */
export function isStudent(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  return user?.role === 'STUDENT'
}

/**
 * Verifica se a pessoa atende aos requisitos de acesso.
 *
 * Sem requisito, libera. Com papel exigido, o papel precisa bater. A permissão
 * `ADMIN` da equipe dispensa as demais permissões.
 */
export function canAccess(user: AuthUser | null, requirements: AccessRequirements): boolean {
  const roles = requirements.roles ?? []
  const permissions = requirements.permissions ?? []
  const allPermissions = requirements.allPermissions ?? []

  if (roles.length === 0 && permissions.length === 0 && allPermissions.length === 0) {
    return true
  }

  if (!user) return false

  if (roles.length > 0 && !roles.includes(user.role)) return false

  if (user.permissionCodes.includes(STAFF_PERMISSIONS.ADMIN)) return true

  if (!allPermissions.every((code) => user.permissionCodes.includes(code))) return false

  return permissions.length === 0 || permissions.some((code) => user.permissionCodes.includes(code))
}

/** A página inicial da área do aluno. */
export const STUDENT_HOME_PATH = '/home'

/** A página inicial do backoffice. */
export const STAFF_HOME_PATH = '/backoffice'

/**
 * Para onde a pessoa vai ao entrar: a equipe para o backoffice, o aluno para o
 * Início (regras de acesso e contas, §2.3 e §5.1).
 */
export function homePathFor(user: Pick<AuthUser, 'role'> | null | undefined): string {
  return isStaff(user) ? STAFF_HOME_PATH : STUDENT_HOME_PATH
}
