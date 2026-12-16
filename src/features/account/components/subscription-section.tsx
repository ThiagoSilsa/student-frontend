// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Icons
import { CircleCheck, CircleSlash, CreditCard, Info } from 'lucide-react'

// Hooks
import { useChangeSubscription, useSubscription } from '../hooks/use-account'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'
import { AccountSectionError, AccountSectionSkeleton } from './account-section-state'

// Lib
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { formatPrice, lastAccessDay } from '../lib/account.lib'

// Types
import type { Subscription } from '../types/account.types'

/** Uma linha "rótulo: valor" do resumo da assinatura. */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

/** O conteúdo, com a assinatura carregada. */
function SubscriptionDetails({ subscription }: { subscription: Subscription }) {
  const { t, i18n } = useTranslation('account')
  const change = useChangeSubscription()
  const [confirming, setConfirming] = useState(false)
  const locale = languageTag(i18n.language)
  const price = formatPrice(subscription.plan.priceCents, locale, subscription.plan.currency)
  const periodEnd = formatDayMonthYear(lastAccessDay(subscription.currentPeriodEnd), locale)
  const isActive = subscription.status === 'active'
  const accessEnded = !isActive && Date.parse(subscription.currentPeriodEnd) <= Date.now()

  return (
    <div className="flex flex-col gap-5">
      <p className="bg-muted/60 text-muted-foreground flex gap-2 rounded-lg p-3 text-sm">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{t('subscription.simulated')}</span>
      </p>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Fact label={t('subscription.plan')}>{subscription.plan.name}</Fact>
        <Fact label={t('subscription.price')}>{t('subscription.price-value', { price })}</Fact>
        <Fact label={t('subscription.status')}>
          <span className="inline-flex items-center gap-1.5">
            {isActive ? (
              <CircleCheck className="text-primary size-4" aria-hidden="true" />
            ) : (
              <CircleSlash className="text-muted-foreground size-4" aria-hidden="true" />
            )}
            {isActive ? t('subscription.active') : t('subscription.canceled')}
          </span>
        </Fact>
        <Fact label={t('subscription.started')}>
          {formatDayMonthYear(subscription.startedAt, locale)}
        </Fact>
        {isActive && subscription.nextChargeAt ? (
          <Fact label={t('subscription.next-charge')}>
            {t('subscription.next-charge-value', {
              date: formatDayMonthYear(subscription.nextChargeAt, locale),
              price,
            })}
          </Fact>
        ) : (
          <Fact label={t('subscription.access-until')}>{periodEnd}</Fact>
        )}
      </dl>

      {!isActive && (
        <p className="text-sm">
          {t(accessEnded ? 'subscription.ended-note' : 'subscription.canceled-note', {
            date: periodEnd,
          })}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <h4 className="text-sm font-semibold">{t('subscription.charges')}</h4>
        {subscription.charges.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t('subscription.charges-empty')}</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('subscription.charge-date')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('subscription.charge-amount')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('subscription.charge-status')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {subscription.charges.map((charge) => (
                  <tr key={charge.id} className="border-t">
                    <td className="px-3 py-2 tabular-nums">
                      {formatDayMonthYear(charge.chargedAt, locale)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatPrice(charge.amountCents, locale, subscription.plan.currency)}
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <CircleCheck className="text-primary size-4" aria-hidden="true" />
                        {t('subscription.paid')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        {isActive ? (
          <Button variant="outline" disabled={change.isPending} onClick={() => setConfirming(true)}>
            {t('subscription.cancel')}
          </Button>
        ) : (
          <Button
            disabled={change.isPending}
            onClick={() =>
              change.mutate('reactivate', {
                onSuccess: () => toast.success(t('subscription.reactivated-toast')),
              })
            }
          >
            {t('subscription.reactivate')}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => {
          if (!open && !change.isPending) setConfirming(false)
        }}
        title={t('subscription.confirm-title')}
        description={t('subscription.confirm-text', { date: periodEnd })}
        confirmLabel={t('subscription.confirm')}
        cancelLabel={t('subscription.keep')}
        variant="destructive"
        isLoading={change.isPending}
        keepOpenOnConfirm
        onConfirm={() =>
          change.mutate('cancel', {
            onSuccess: () => {
              toast.success(t('subscription.canceled-toast'))
              setConfirming(false)
            },
          })
        }
      />
    </div>
  )
}

/**
 * Assinatura (regras de conta e privacidade, §6): toda simulada, sem forma de
 * pagamento e sem campo de cartão.
 */
export function SubscriptionSection() {
  const { t } = useTranslation('account')
  const subscription = useSubscription()

  return (
    <SectionCard
      icon={CreditCard}
      title={t('subscription.title')}
      description={t('subscription.description')}
    >
      {subscription.isError && !subscription.data ? (
        <AccountSectionError onRetry={() => void subscription.refetch()} />
      ) : !subscription.data ? (
        <AccountSectionSkeleton />
      ) : (
        <SubscriptionDetails subscription={subscription.data} />
      )}
    </SectionCard>
  )
}
