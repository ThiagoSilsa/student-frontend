// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { BookCheck, ClipboardList, Layers, Target } from 'lucide-react'

// Components
import { MetricCard } from '#/shared/components/metric-card'

// Lib
import { accuracyPercent } from '../lib/performance.lib'

// Types
import type { Performance } from '../types/performance.types'

const ICON_CLASS = 'text-muted-foreground size-4'

/** Os números gerais (regras de Desempenho, §3). */
export function PerformanceSummary({ summary }: { summary: Performance['summary'] }) {
  const { t } = useTranslation('performance')
  const accuracy = accuracyPercent(summary.correct, summary.answered)

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard
        icon={<ClipboardList aria-hidden="true" className={ICON_CLASS} />}
        label={t('summary.answered')}
        value={summary.answered}
        sub={t('summary.answered-sub', { count: summary.questions })}
      />
      <MetricCard
        icon={<Target aria-hidden="true" className={ICON_CLASS} />}
        label={t('summary.accuracy')}
        value={accuracy === null ? t('dash') : t('percent', { value: accuracy })}
        sub={t('summary.accuracy-sub', { count: summary.correct })}
      />
      <MetricCard
        icon={<BookCheck aria-hidden="true" className={ICON_CLASS} />}
        label={t('summary.mock-exams')}
        value={summary.mockExams}
        sub={t('summary.mock-exams-sub')}
      />
      <MetricCard
        icon={<Layers aria-hidden="true" className={ICON_CLASS} />}
        label={t('summary.study')}
        value={summary.flashcardReviews}
        sub={t('summary.study-sub', { count: summary.summariesReviewed })}
      />
    </div>
  )
}
