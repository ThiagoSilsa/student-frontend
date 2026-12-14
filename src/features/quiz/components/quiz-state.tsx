// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do conteúdo enquanto carrega (regras de Quiz, §8). */
export function QuizSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-40 rounded-xl" />
      ))}
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§8). */
export function QuizError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('quiz')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}

/** Curso sem quiz (§2.3; regras de cursos e recorte, §5.8). */
export function QuizEmptyCourse() {
  const { t } = useTranslation('quiz')
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('empty.title')}</p>
      <p className="text-muted-foreground text-sm">{t('empty.text')}</p>
      <Button asChild variant="outline">
        <Link to="/home">{t('empty.home')}</Link>
      </Button>
    </div>
  )
}

/** Quiz que não está no curso ativo (§2.3). */
export function QuizUnavailable() {
  const { t } = useTranslation('quiz')
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('unavailable.title')}</p>
      <p className="text-muted-foreground text-sm">{t('unavailable.text')}</p>
      <Button asChild variant="outline">
        <Link to="/quiz">{t('unavailable.back')}</Link>
      </Button>
    </div>
  )
}
