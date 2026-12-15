// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { CalendarX2, Filter, ListPlus } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '#/shared/components/ui/card'
import { Progress } from '#/shared/components/ui/progress'
import { NotebookActionsMenu } from './notebook-actions-menu'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { weekEndOf } from '#/shared/lib/weekly-error-notebook.lib'
import { accuracyPercent, answeredPercent, recoveredPercent } from '../lib/notebook-tabs.lib'

// Types
import type { NotebookCardProps } from '../types/notebooks-components.types'

/**
 * O cartão do caderno (regras de Cadernos, §6.2): o nome (ou a semana), de
 * onde veio, o número de questões, o progresso, o percentual de acerto (§6.4)
 * e, no caderno de erros, o de recuperadas (§6.5), e as ações. O caderno de
 * erros abre nas questões mais erradas (§5.7).
 */
export function NotebookCard({ notebook, onRename, onReset, onDelete }: NotebookCardProps) {
  const { t, i18n } = useTranslation('notebooks')
  const weekly = notebook.kind === 'weekly_errors'
  const { progress } = notebook

  const title =
    weekly && notebook.weekStart
      ? t('card.weekly-title', {
          from: formatCivilDayMonth(notebook.weekStart, i18n.language),
          to: formatCivilDayMonth(weekEndOf(notebook.weekStart), i18n.language),
        })
      : (notebook.name ?? '')
  const origin = weekly
    ? t('card.origin-weekly')
    : notebook.source === 'filters'
      ? notebook.course
        ? t('card.origin-filters-course', { course: notebook.course.name })
        : t('card.origin-filters')
      : t('card.origin-manual')
  const OriginIcon = weekly ? CalendarX2 : notebook.source === 'filters' ? Filter : ListPlus
  const action =
    notebook.solved || weekly ? 'card.open' : progress.answered > 0 ? 'card.continue' : 'card.start'
  const accuracy = accuracyPercent(notebook)
  const recovered = recoveredPercent(notebook)

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex items-start justify-between gap-2 px-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="truncate font-semibold">{title}</h3>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <OriginIcon aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{origin}</span>
          </p>
        </div>
        <NotebookActionsMenu
          notebook={notebook}
          onRename={onRename}
          onReset={onReset}
          onDelete={onDelete}
        />
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2 px-5">
        {notebook.questionCount === 0 ? (
          <p className="text-muted-foreground text-sm">{t('card.empty')}</p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="tabular-nums">
                {t('card.answered', { answered: progress.answered, count: notebook.questionCount })}
              </span>
              {notebook.solved && <Badge variant="secondary">{t('card.solved')}</Badge>}
            </div>
            <Progress
              value={answeredPercent(notebook)}
              aria-label={t('card.progress-label')}
              className="h-2"
            />
            <p className="text-muted-foreground text-xs tabular-nums">
              {t('card.score', { correct: progress.correct, wrong: progress.wrong })}
            </p>
            <p className="text-sm tabular-nums">
              {accuracy === null
                ? t('card.accuracy-none')
                : t('card.accuracy', { percent: accuracy })}
            </p>
            {recovered !== null && (
              <p className="text-sm tabular-nums">
                {t('card.recovered', {
                  recovered: notebook.recoveredCount ?? 0,
                  count: notebook.questionCount,
                  percent: recovered,
                })}
              </p>
            )}
          </>
        )}
      </CardContent>

      <CardFooter className="px-5">
        {notebook.questionCount > 0 && weekly && (
          <Button asChild size="sm" variant={notebook.solved ? 'outline' : 'default'}>
            <Link to="/notebooks/$notebookId/errors" params={{ notebookId: notebook.id }}>
              {t(action)}
            </Link>
          </Button>
        )}
        {notebook.questionCount > 0 && !weekly && (
          <Button asChild size="sm" variant={notebook.solved ? 'outline' : 'default'}>
            <Link
              to="/notebooks/$notebookId"
              params={{ notebookId: notebook.id }}
              search={{ position: notebook.nextPosition > 1 ? notebook.nextPosition : undefined }}
            >
              {t(action)}
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
