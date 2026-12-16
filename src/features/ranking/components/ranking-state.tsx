// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do conteúdo enquanto carrega (regras de Ranking, §6). */
export function RankingSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-9 w-72 rounded-lg" />
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§6). */
export function RankingError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('ranking')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}
