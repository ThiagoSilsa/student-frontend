// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'

// Types
import type { DeckCountsProps } from '../types/flashcards-components.types'

/** As situações do baralho (regras de Flashcards, §3.4) e como a revisão funciona (§3). */
export function DeckCounts({ counts }: DeckCountsProps) {
  const { t } = useTranslation('flashcards')
  const tiles = [
    { key: 'total', value: counts.total, className: '' },
    { key: 'new', value: counts.new, className: 'text-sky-600 dark:text-sky-400' },
    { key: 'learning', value: counts.learning, className: 'text-amber-600 dark:text-amber-400' },
    {
      key: 'mastered',
      value: counts.mastered,
      className: 'text-emerald-600 dark:text-emerald-400',
    },
    { key: 'due', value: counts.due, className: 'text-primary' },
  ] as const

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle className="text-base">{t('counts.title')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-5">
        <dl className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {tiles.map((tile) => (
            <div key={tile.key} className="flex flex-col">
              <dt className="text-muted-foreground text-xs">{t(`counts.${tile.key}`)}</dt>
              <dd className={`text-2xl font-semibold tabular-nums ${tile.className}`}>
                {tile.value}
              </dd>
            </div>
          ))}
        </dl>
        <details className="text-sm">
          <summary className="text-primary cursor-pointer font-medium">{t('how.title')}</summary>
          <p className="text-muted-foreground mt-2 leading-relaxed">{t('how.text')}</p>
        </details>
      </CardContent>
    </Card>
  )
}
