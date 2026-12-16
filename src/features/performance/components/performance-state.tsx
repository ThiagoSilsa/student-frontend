// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do conteúdo enquanto carrega (regras de Desempenho, §10). */
export function PerformanceSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-9 w-full max-w-xl rounded-lg" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§10). */
export function PerformanceError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('performance')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}

/** Quem ainda não respondeu nada (§10). */
export function PerformanceEmpty() {
  const { t } = useTranslation('performance')
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-10 text-center">
      <p className="text-muted-foreground max-w-md text-sm">{t('empty.text')}</p>
      <Button asChild variant="outline">
        <Link to="/questions">{t('empty.go')}</Link>
      </Button>
    </div>
  )
}
