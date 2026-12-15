// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { PartyPopper, RotateCcw } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Types
import type { SessionResultProps } from '../types/flashcards-components.types'

/** O fim da sessão (regras de Flashcards, §5.5 e §5.8). */
export function SessionResult({ counts, missed, onReviewMissed, deckSearch }: SessionResultProps) {
  const { t } = useTranslation('flashcards')

  return (
    <section className="bg-card flex flex-col items-center gap-4 rounded-2xl border px-5 py-10 text-center">
      <PartyPopper aria-hidden="true" className="text-primary size-8" />
      <h2 className="text-xl font-semibold">{t('result.title')}</h2>
      <p className="text-muted-foreground">{t('result.summary', { ...counts })}</p>
      {missed === 0 && <p className="font-medium">{t('result.all-known')}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {missed > 0 && (
          <Button onClick={onReviewMissed} autoFocus>
            <RotateCcw aria-hidden="true" className="size-4" />
            {t('result.review-missed', { count: missed })}
          </Button>
        )}
        <Button asChild variant={missed > 0 ? 'outline' : 'default'}>
          <Link to="/flashcards" search={deckSearch}>
            {t('result.back')}
          </Link>
        </Button>
      </div>
    </section>
  )
}
