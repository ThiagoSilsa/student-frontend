/** As seções de Minha conta, na ordem do menu (regras de conta e privacidade, §2.1). */
export const ACCOUNT_SECTIONS = [
  'profile',
  'preferences',
  'courses',
  'subscription',
  'privacy',
  'terms',
] as const

/** O tamanho do nome (§3.1). */
export const PROFILE_NAME_LIMITS = { min: 2, max: 80 } as const

/** A palavra que libera a exclusão da conta (§7.2), igual nos dois idiomas. */
export const DELETE_ACCOUNT_CONFIRMATION = 'EXCLUIR'

/** O começo do nome do arquivo de "Baixar meus dados" (§7.1). */
export const DATA_EXPORT_FILE_PREFIX = 'techlithy-estudos-meus-dados'
