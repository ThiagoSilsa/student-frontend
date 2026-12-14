// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { Clock } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '#/shared/components/ui/card'
import { MockExamFacts } from './mock-exam-facts'
import { VerdictBadge } from './verdict-badge'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { formatPoints, percentOf } from '../lib/mock-exam-result.lib'

// Types
import type { MockExamCardProps } from '../types/mock-exams-components.types'

/**
 * Um simulado na lista (regras de Simulados, §2.2): os números, as vezes que o
 * aluno fez, a última nota e, em andamento, quando o tempo acaba.
 */
export function MockExamCard({ exam }: MockExamCardProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  const last = exam.lastAttempt

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-col gap-1 px-5">
        <h3 className="font-semibold">{exam.name}</h3>
        <MockExamFacts
          questionCount={exam.questionCount}
          durationMinutes={exam.durationMinutes}
          alternatives={exam.alternatives}
        />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2 px-5 text-sm">
        {exam.inProgress ? (
          <p className="text-primary flex items-center gap-1.5 font-medium">
            <Clock aria-hidden="true" className="size-4" />
            {t('list.in-progress', { time: formatDateTime(exam.inProgress.expiresAt, locale) })}
          </p>
        ) : null}
        {last ? (
          <div className="flex flex-wrap items-center gap-2">
            <span>
              {t('list.last', {
                count: exam.attemptCount,
                points: formatPoints(last.points, locale),
                max: formatPoints(last.maxPoints, locale),
                percent: percentOf(last.points, last.maxPoints),
              })}
            </span>
            <VerdictBadge verdict={last.verdict} />
          </div>
        ) : (
          <p className="text-muted-foreground">{t('list.never')}</p>
        )}
      </CardContent>
      <CardFooter className="px-5">
        <Button asChild size="sm" variant={exam.inProgress ? 'default' : 'outline'}>
          <Link to="/mock-exams/$mockExamId" params={{ mockExamId: exam.id }}>
            {exam.inProgress ? t('list.continue') : t('list.open')}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
