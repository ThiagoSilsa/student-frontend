// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check, RotateCw, X } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { Separator } from '#/shared/components/ui/separator'

// Types
import type { FlashcardStudyCardProps } from '../types/flashcards-components.types'

/**
 * O card na tela (regras de Flashcards, §5.2 e §5.3): a frente, o verso
 * depois de virar, e "Não sabia" ou "Sabia".
 */
export function FlashcardStudyCard({
  card,
  flipped,
  busy,
  onFlip,
  onAnswer,
}: FlashcardStudyCardProps) {
  const { t } = useTranslation('flashcards')

  return (
    <article className="bg-card flex flex-col gap-5 rounded-2xl border p-5 shadow-sm sm:p-7">
      <header className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground">
          {card.disciplineName} · {card.topicName}
        </span>
        <Badge variant="outline">{t(`status.${card.status}`)}</Badge>
      </header>

      <section aria-label={t('session.front')} className="flex flex-col gap-2">
        <h2 className="text-muted-foreground text-xs font-medium uppercase">
          {t('session.front')}
        </h2>
        <p className="text-lg leading-relaxed whitespace-pre-line">{card.front}</p>
      </section>

      {flipped && (
        <>
          <Separator />
          <section
            aria-label={t('session.back')}
            aria-live="polite"
            className="flex flex-col gap-2"
          >
            <h2 className="text-muted-foreground text-xs font-medium uppercase">
              {t('session.back')}
            </h2>
            <p className="leading-relaxed whitespace-pre-line">{card.back}</p>
          </section>
        </>
      )}

      <footer className="flex flex-wrap gap-3 pt-1">
        {flipped ? (
          <>
            <Button
              variant="outline"
              className="flex-1 border-red-500/60 text-red-700 hover:bg-red-500/10 dark:text-red-300"
              disabled={busy}
              onClick={() => onAnswer(false)}
            >
              <X aria-hidden="true" className="size-4" />
              {t('session.missed')}
            </Button>
            <Button
              className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
              disabled={busy}
              onClick={() => onAnswer(true)}
            >
              <Check aria-hidden="true" className="size-4" />
              {t('session.knew')}
            </Button>
          </>
        ) : (
          <Button className="flex-1" onClick={onFlip} autoFocus>
            <RotateCw aria-hidden="true" className="size-4" />
            {t('session.flip')}
          </Button>
        )}
      </footer>
    </article>
  )
}
