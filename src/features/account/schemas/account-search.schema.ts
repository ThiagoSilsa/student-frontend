import { z } from 'zod'

// Constants
import { ACCOUNT_SECTIONS } from '../constants/account.constants'

/** A seção de Minha conta no endereço (regras de conta e privacidade, §2.1): a errada some. */
export const accountSearchSchema = z.object({
  section: z.enum(ACCOUNT_SECTIONS).optional().catch(undefined),
})
