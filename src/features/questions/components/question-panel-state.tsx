// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno de uma aba enquanto ela carrega (regras de Questões, §11). */
export function QuestionPanelLoading() {
  return (
    <div className="flex flex-col gap-2 py-2" aria-busy="true">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-3/5" />
    </div>
  )
}

/** O erro de uma aba, com o "Tentar de novo" (§11). */
export function QuestionPanelError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('questions')
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 py-4 text-sm">
      <span>{t('error.panel')}</span>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}
