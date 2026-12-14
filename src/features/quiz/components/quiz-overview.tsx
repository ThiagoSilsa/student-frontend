// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Play, RotateCcw } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'
import { QuizBreakdownTable } from './quiz-breakdown-table'
import { QuizStatsTiles } from './quiz-stats-tiles'

// Types
import type { QuizOverviewProps } from '../types/quiz-components.types'

/**
 * A apresentação do quiz (regras de Quiz, §4): o tema e a pergunta, os
 * números do aluno, começar, o roteiro e o domínio por lista ou grupo.
 */
export function QuizOverview({ detail, onStart }: QuizOverviewProps) {
  const { t } = useTranslation('quiz')
  const { stats } = detail
  const isChoice = detail.kind === 'choice'

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-1">
        <p className="text-primary text-sm font-medium">{detail.about}</p>
        <p className="text-muted-foreground max-w-3xl text-sm">{detail.description}</p>
      </section>

      <QuizStatsTiles stats={stats} />

      <Card className="gap-4 py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">{t('overview.start')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-5">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onStart({ kind: 'all' })}>
              <Play aria-hidden="true" className="size-4" />
              {t('overview.all', { count: stats.itemCount })}
            </Button>
            <Button
              variant="outline"
              disabled={stats.pendingErrors === 0}
              onClick={() => onStart({ kind: 'wrong' })}
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              {t('overview.wrong', { count: stats.pendingErrors })}
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            {t('overview.shuffled')}{' '}
            {isChoice &&
              t(
                detail.fixedOptionOrder ? 'overview.fixed-options' : 'overview.shuffled-options',
              )}{' '}
            {detail.kind === 'classify'
              ? t('overview.keys-classify', { count: detail.lists.length })
              : t('overview.keys-choice')}
          </p>

          {detail.guide.length > 0 && (
            <details className="rounded-lg border px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium">
                {t(isChoice ? 'overview.guide-choice' : 'overview.guide-classify')}
              </summary>
              <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-sm">
                {detail.guide.map((step, index) => (
                  <li key={index}>
                    <span>{step.title}</span>{' '}
                    <strong className="font-semibold">→ {step.text}</strong>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <QuizBreakdownTable detail={detail} onStart={onStart} />
        </CardContent>
      </Card>
    </div>
  )
}
