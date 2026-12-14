// i18n
import { useTranslation } from 'react-i18next'

// Types
import type { QuizStats } from '../types/quiz.types'

/** Os números do aluno no quiz (regras de Quiz, §4.1 e §6.2). */
export function QuizStatsTiles({ stats }: { stats: QuizStats }) {
  const { t } = useTranslation('quiz')
  const tiles = [
    { label: t('overview.stats.seen'), value: stats.seen, total: stats.itemCount },
    { label: t('overview.stats.mastered'), value: stats.mastered, total: stats.itemCount },
    { label: t('overview.stats.pending'), value: stats.pendingErrors, total: null },
    { label: t('overview.stats.answers'), value: stats.answers, total: null },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="bg-card rounded-xl border px-4 py-3">
          <dt className="text-muted-foreground text-xs">{tile.label}</dt>
          <dd className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold">{tile.value}</span>
            {tile.total !== null && (
              <span className="text-muted-foreground text-xs">
                {t('overview.of-total', { total: tile.total })}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
