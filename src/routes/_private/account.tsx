import { createFileRoute } from '@tanstack/react-router'

// Pages
import { AccountPage } from '#/features/account/routes'

// Schemas
import { accountSearchSchema } from '#/features/account/schemas/account-search.schema'

/** Minha conta (regras de conta e privacidade): a seção aberta fica no endereço (§2.1). */
export const Route = createFileRoute('/_private/account')({
  validateSearch: accountSearchSchema,
  component: AccountPage,
})
