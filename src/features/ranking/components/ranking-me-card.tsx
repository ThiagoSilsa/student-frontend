// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Trophy } from 'lucide-react'

// Components
import { Card, CardContent } from '#/shared/components/ui/card'

// Lib
import { rankingPercent } from '../lib/ranking-view.lib'

// Types
import type { Ranking } from '../types/ranking.types'

/** A posição do aluno na semana (regras de Ranking, §5.1). */
export function RankingMeCard({ me }: { me: Ranking['me'] }) {
  const { t } = useTranslation('ranking')
  const percent = rankingPercent(me)

  return (
    <Card className="border-primary/30 bg-primary/5 py-0">
      <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
        <div className="flex items-center gap-3">
          <Trophy aria-hidden="true" className="text-primary size-8" />
          <div>
            <p className="text-muted-foreground text-xs">{t('me.title')}</p>
            <p className="text-3xl font-semibold tabular-nums">
              {t('me.position', { position: me.position })}
              <span className="text-muted-foreground ml-2 text-sm font-normal">
                {t('me.of', { count: me.total })}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <p>{t('me.correct', { count: me.correct })}</p>
          <p className="text-muted-foreground">
            {t('me.accuracy', {
              value: percent === null ? t('dash') : t('percent', { value: percent }),
            })}
          </p>
          <p className="font-medium">
            {me.gapToNext === null ? t('me.first') : t('me.gap', { count: me.gapToNext })}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
