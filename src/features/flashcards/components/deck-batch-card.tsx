// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { CalendarCheck, Play } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#/shared/components/ui/card'
import { ReturningNotice } from './returning-notice'

// Types
import type { DeckBatchCardProps } from '../types/flashcards-components.types'

/**
 * O lote do dia (regras de Flashcards, §4.5 a §4.7): o que falta hoje, com a
 * divisão entre vencidos e novos, os cards que voltam em minutos, o que já
 * foi revisado e o limite de novos, com o botão de estudar o lote.
 */
export function DeckBatchCard({ deck }: DeckBatchCardProps) {
  const { t } = useTranslation('flashcards')
  const done = deck.remainingToday === 0

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarCheck aria-hidden="true" className="text-primary size-5" />
          {t('batch.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2 px-5">
        {done ? (
          <>
            <p className="text-lg font-semibold">{t('batch.done')}</p>
            <p className="text-muted-foreground text-sm">{t('batch.done-hint')}</p>
          </>
        ) : (
          <>
            <p className="flex items-baseline gap-2">
              <span className="text-4xl font-semibold tabular-nums">{deck.remainingToday}</span>
              <span className="text-muted-foreground">
                {t('batch.remaining', { count: deck.remainingToday })}
              </span>
            </p>
            <p className="text-sm font-medium">
              {t('batch.split-review', { count: deck.reviewToday })} ·{' '}
              {t('batch.split-new', { count: deck.newToday })}
            </p>
          </>
        )}
        {/* §4.7: os cards que voltam em minutos e a hora do próximo. */}
        <ReturningNotice count={deck.returningCount} nextAt={deck.nextReturnAt} />
        <p className="text-muted-foreground text-sm">
          {t('batch.reviewed-today', { count: deck.reviewedToday })} ·{' '}
          {t('batch.limit', { count: deck.perDay })}
        </p>
      </CardContent>
      {!done && (
        <CardFooter className="px-5">
          <Button asChild>
            <Link to="/flashcards" search={{ study: 'today' }}>
              <Play aria-hidden="true" className="size-4" />
              {t('batch.start')}
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
