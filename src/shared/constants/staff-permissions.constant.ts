/**
 * Permissões da equipe no backoffice (plano/PRODUTO.md, seção 2).
 *
 * `ADMIN` libera tudo; as outras recortam o menu do backoffice por área.
 */
export const STAFF_PERMISSIONS = {
  ADMIN: 'BACKOFFICE_ADMIN',
  CONTENT: 'BACKOFFICE_CONTENT',
  MODERATION: 'BACKOFFICE_MODERATION',
  SALES: 'BACKOFFICE_SALES',
} as const

/** Todas as permissões da equipe, para a conta com acesso total. */
export const ALL_STAFF_PERMISSIONS: string[] = Object.values(STAFF_PERMISSIONS)
