// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Button } from '#/shared/components/ui/button'
import { VerdictBadge } from './verdict-badge'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { formatPoints, percentOf } from '../lib/mock-exam-result.lib'

// Types
import type { AttemptsTableProps } from '../types/mock-exams-components.types'

/**
 * As tentativas do simulado, da mais recente à mais antiga (regras de
 * Simulados, §8): a data, a nota, a porcentagem e o resultado.
 */
export function AttemptsTable({ attempts }: AttemptsTableProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  if (attempts.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('attempts.none')}</p>
  }
  return (
    <ul className="divide-y">
      {attempts.map((attempt) => (
        <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex flex-col gap-0.5 text-sm">
            <span className="font-medium">{formatDateTime(attempt.finishedAt, locale)}</span>
            <span className="text-muted-foreground tabular-nums">
              {t('attempts.score', {
                points: formatPoints(attempt.points, locale),
                max: formatPoints(attempt.maxPoints, locale),
                percent: percentOf(attempt.points, attempt.maxPoints),
              })}
              {attempt.timedOut ? ` · ${t('attempts.timed-out')}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <VerdictBadge verdict={attempt.verdict} />
            <Button asChild size="sm" variant="ghost">
              <Link to="/mock-exams/attempts/$attemptId" params={{ attemptId: attempt.id }}>
                {t('attempts.open')}
              </Link>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
