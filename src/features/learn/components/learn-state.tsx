// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do assunto enquanto carrega (regras de Aprendizado, §8). */
export function LearnTopicSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-16 rounded-xl" />
      ))}
    </div>
  )
}

/** O contorno da página enquanto o índice carrega (§8). */
export function LearnSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]" aria-hidden="true">
      <Skeleton className="h-96 rounded-xl" />
      <LearnTopicSkeleton />
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§8). */
export function LearnError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('learn')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}

/** Curso sem resumo nem mapa (§2.4). */
export function LearnEmptyCourse() {
  const { t } = useTranslation('learn')
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('empty.title')}</p>
      <Button asChild variant="outline">
        <Link to="/home">{t('empty.home')}</Link>
      </Button>
    </div>
  )
}
