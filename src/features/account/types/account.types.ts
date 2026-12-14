import type { z } from 'zod'

// Schemas
import type {
  dataExportSchema,
  subscriptionChargeSchema,
  subscriptionSchema,
  updateProfileSchema,
} from '../schemas/account.schema'

// Constants
import type { ACCOUNT_SECTIONS } from '../constants/account.constants'

export type Subscription = z.infer<typeof subscriptionSchema>
export type SubscriptionCharge = z.infer<typeof subscriptionChargeSchema>
export type DataExport = z.infer<typeof dataExportSchema>
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>

/** Uma seção de Minha conta (§2.1). */
export type AccountSection = (typeof ACCOUNT_SECTIONS)[number]
