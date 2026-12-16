// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno de uma seção enquanto carrega (regras de conta e privacidade, §2.2). */
export function AccountSectionSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-40 rounded-xl" />
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§2.2). */
export function AccountSectionError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('account')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}
