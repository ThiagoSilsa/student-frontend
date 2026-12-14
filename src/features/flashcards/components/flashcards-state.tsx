// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** O contorno do conteúdo enquanto carrega (regras de Flashcards, §6). */
export function FlashcardsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-44 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}

/** A carga que falhou, com "Tentar de novo" (§6). */
export function FlashcardsError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('flashcards')
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('error.title')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('error.retry')}
      </Button>
    </div>
  )
}

/** Curso sem flashcard (§2.3). */
export function FlashcardsEmptyCourse() {
  const { t } = useTranslation('flashcards')
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="font-medium">{t('empty.title')}</p>
      <Button asChild variant="outline">
        <Link to="/home">{t('empty.home')}</Link>
      </Button>
    </div>
  )
}
