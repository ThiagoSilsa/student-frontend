// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Trophy } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { cn } from '#/shared/lib/utils'
import { podiumOf, rankingPercent } from '../lib/ranking-view.lib'

// Types
import type { RankingEntry } from '../types/ranking.types'

/** O tom do troféu de cada lugar do pódio (§5.2). O texto vai junto. */
const PODIUM_CLASS = {
  1: 'text-amber-500',
  2: 'text-zinc-400',
  3: 'text-orange-700 dark:text-orange-400',
} as const

const TH = 'px-3 py-2 font-medium'

/**
 * A lista da semana (regras de Ranking, §5.2 e §5.3): o aluno aparece como
 * "Você", com selo e fundo, e os três primeiros com o troféu.
 */
export function RankingTable({ entries }: { entries: readonly RankingEntry[] }) {
  const { t } = useTranslation('ranking')

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <caption className="sr-only">{t('table.caption')}</caption>
        <thead className="bg-muted/50 text-muted-foreground text-xs">
          <tr>
            <th scope="col" className={`${TH} w-20 text-left`}>
              {t('table.position')}
            </th>
            <th scope="col" className={`${TH} text-left`}>
              {t('table.student')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('table.correct')}
            </th>
            <th scope="col" className={`${TH} hidden text-right sm:table-cell`}>
              {t('table.answered')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('table.accuracy')}
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const podium = podiumOf(entry.position)
            const percent = rankingPercent(entry)
            return (
              <tr
                key={`${entry.position}-${entry.name}-${index}`}
                className={cn('border-t', entry.isMe && 'bg-primary/10 font-semibold')}
                aria-current={entry.isMe ? 'true' : undefined}
              >
                <td className="px-3 py-2 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    {podium ? (
                      <Trophy aria-hidden="true" className={cn('size-4', PODIUM_CLASS[podium])} />
                    ) : null}
                    <span aria-hidden={podium ? true : undefined}>
                      {t('table.position-value', { position: entry.position })}
                    </span>
                    {podium ? (
                      <span className="sr-only">{t('table.podium', { position: podium })}</span>
                    ) : null}
                  </span>
                </td>
                <th scope="row" className="px-3 py-2 text-left font-[inherit]">
                  {entry.isMe ? <Badge>{t('table.you')}</Badge> : entry.name}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">{entry.correct}</td>
                <td className="hidden px-3 py-2 text-right tabular-nums sm:table-cell">
                  {entry.answered}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {percent === null ? t('dash') : t('percent', { value: percent })}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
