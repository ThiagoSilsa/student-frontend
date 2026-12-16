import { z } from 'zod'

// Constants
import { PROFILE_NAME_LIMITS } from '../constants/account.constants'

/*
  Minha conta (regras de conta e privacidade; ADR 0006): os contratos de
  `PUT /me/profile`, `GET /me/subscription`, `POST /me/subscription/cancel`,
  `POST /me/subscription/reactivate` e `GET /me/data-export`. As preferências
  e o aluno (`GET /me`) estão em `shared`, porque outras telas os usam.
*/

/** Corpo de `PUT /me/profile` (§3.1): o nome sem espaços nas pontas. */
export const updateProfileSchema = z.object({
  name: z.string().trim().min(PROFILE_NAME_LIMITS.min).max(PROFILE_NAME_LIMITS.max),
})

/** Uma cobrança do plano (§6.4). Nunca leva dado de pagamento (§6.2). */
export const subscriptionChargeSchema = z.object({
  id: z.uuid(),
  chargedAt: z.iso.datetime(),
  amountCents: z.int().nonnegative(),
  status: z.literal('paid'),
})

/** A assinatura do plano único (§6). */
export const subscriptionSchema = z.object({
  plan: z.object({
    name: z.string().min(1),
    priceCents: z.int().nonnegative(),
    currency: z.literal('BRL'),
    interval: z.literal('month'),
  }),
  status: z.enum(['active', 'canceled']),
  startedAt: z.iso.datetime(),
  /** O fim do período já pago: a próxima cobrança, ou o fim do acesso se cancelada. */
  currentPeriodEnd: z.iso.datetime(),
  /** Nula quando cancelada (§6.3). */
  nextChargeAt: z.iso.datetime().nullable(),
  canceledAt: z.iso.datetime().nullable(),
  /** Da mais recente à mais antiga (§6.4). */
  charges: z.array(subscriptionChargeSchema),
  /** No protótipo, tudo é simulado (§6.2). */
  simulated: z.boolean(),
})

/** O arquivo de "Baixar meus dados" (§7.1): o formato e o instante, o resto passa. */
export const dataExportSchema = z.looseObject({
  format: z.string().min(1),
  exportedAt: z.iso.datetime(),
})
