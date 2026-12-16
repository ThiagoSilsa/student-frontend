// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { TrendingUp } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { Toggle } from '#/shared/components/toggle'
import { EvolutionChart } from './evolution-chart'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { accuracyPercent, evolutionSeries, isCurrentPeriod } from '../lib/performance.lib'

// Constants
import { EVOLUTION_PERIODS } from '../constants/performance.constants'

// Types
import type { EvolutionPeriod, Performance } from '../types/performance.types'

type EvolutionPanelProps = {
  evolution: Performance['evolution']
  period: EvolutionPeriod
  onPeriodChange: (period: EvolutionPeriod) => void
}

const TH = 'px-3 py-2 font-medium'

/**
 * A evolução por dia ou por semana (regras de Desempenho, §5): o gráfico e a
 * tabela, do período mais recente ao mais antigo.
 */
export function EvolutionPanel({ evolution, period, onPeriodChange }: EvolutionPanelProps) {
  const { t, i18n } = useTranslation('performance')
  const series = evolutionSeries(evolution, period)
  const tickOf = (start: string) => formatCivilDayMonth(start, i18n.language)
  const labelOf = (start: string) => {
    if (period === 'week') return t('evolution.week-of', { date: tickOf(start) })
    return isCurrentPeriod(series, start) ? t('evolution.today') : tickOf(start)
  }

  return (
    <SectionCard
      icon={TrendingUp}
      title={t('evolution.title')}
      description={t(period === 'week' ? 'evolution.subtitle-week' : 'evolution.subtitle-day')}
      wrapAction
      action={
        <Toggle
          items={EVOLUTION_PERIODS.map((id) => ({ id, label: t(`evolution.${id}`) }))}
          value={period}
          onChange={onPeriodChange}
          ariaLabel={t('evolution.period')}
        />
      }
    >
      <EvolutionChart series={series} period={period} labelOf={labelOf} tickOf={tickOf} />
      <details className="mt-4">
        <summary className="text-primary cursor-pointer text-sm font-medium">
          {t('evolution.table')}
        </summary>
        <div className="mt-2 overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs">
              <tr>
                <th scope="col" className={`${TH} text-left`}>
                  {t(period === 'week' ? 'evolution.column-week' : 'evolution.column-day')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('evolution.column-answered')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('evolution.column-correct')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('evolution.column-accuracy')}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((point) => {
                const percent = accuracyPercent(point.correct, point.answered)
                const current = isCurrentPeriod(series, point.start)
                return (
                  <tr key={point.start} className="border-t">
                    <th scope="row" className="px-3 py-1.5 text-left font-normal">
                      {labelOf(point.start)}
                      {current && (
                        <span className="text-muted-foreground ml-1 text-xs">
                          (
                          {t(
                            period === 'week' ? 'evolution.current-week' : 'evolution.current-day',
                          )}
                          )
                        </span>
                      )}
                    </th>
                    <td className="px-3 py-1.5 text-right tabular-nums">{point.answered}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{point.correct}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {percent === null ? t('dash') : t('percent', { value: percent })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </details>
    </SectionCard>
  )
}
