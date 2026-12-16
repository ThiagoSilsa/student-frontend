// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do conteúdo enquanto carrega (regras de Simulados, §9). */
export function MockExamsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-44 rounded-xl" />
      ))}
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§9). */
export function MockExamsError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('mockExams')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}
