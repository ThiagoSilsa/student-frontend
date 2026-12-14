// i18n
import { useTranslation } from 'react-i18next'

// Hooks
import { useDurationText } from '../hooks/use-duration-text'

// Lib
import { percentOf, timeStats } from '../lib/mock-exam-result.lib'

// Types
import type { ResultSummaryProps } from '../types/mock-exams-components.types'

/**
 * Os números do resultado (regras de Simulados, §7.1): acertos, porcentagem,
 * em branco, tempo gasto e a média por questão, com a que a prova permite.
 */
export function ResultSummary({ attempt, result }: ResultSummaryProps) {
  const { t } = useTranslation('mockExams')
  const durationText = useDurationText()
  const times = timeStats({
    startedAt: attempt.startedAt,
    finishedAt: attempt.finishedAt ?? attempt.expiresAt,
    durationMinutes: attempt.durationMinutes,
    questionCount: result.questionCount,
  })
  const stats = [
    {
      label: t('result.correct'),
      value: t('result.correct-value', {
        correct: result.correctCount,
        total: result.questionCount,
      }),
    },
    {
      label: t('result.percent'),
      value: `${percentOf(result.correctCount, result.questionCount)}%`,
    },
    { label: t('result.blank'), value: String(result.blankCount) },
    { label: t('result.time'), value: durationText(times.spentMs) },
    {
      label: t('result.average'),
      value: t('result.average-value', {
        average: durationText(times.averageMs),
        allowed: durationText(times.allowedAverageMs),
      }),
    },
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-muted/40 flex flex-col gap-1 rounded-lg border p-3">
          <dt className="text-muted-foreground text-xs">{stat.label}</dt>
          <dd className="text-base font-semibold tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}
