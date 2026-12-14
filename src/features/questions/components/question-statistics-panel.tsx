// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, UserRound } from 'lucide-react'

// Hooks
import { useQuestionStatistics } from '../hooks/use-question-details'

// Components
import { QuestionLockedPanel } from './question-locked-panel'
import { QuestionPanelError, QuestionPanelLoading } from './question-panel-state'

// Lib
import { buildStatisticsView } from '../lib/question-statistics.lib'
import { cn } from '#/shared/lib/utils'

// Constants
import { ALTERNATIVE_LETTERS } from '#/shared/components/question-view'

// Types
import type { QuestionStatisticsPanelProps } from '../types/questions-components.types'

/**
 * A aba Estatística (regras de Questões, §7): o total de respostas, a taxa
 * de acerto e a parte de cada alternativa, de todos os alunos. Só abre depois
 * de responder (§5.3). Cada barra traz o número escrito ao lado, e a certa e
 * a do aluno têm ícone e texto, não só a cor.
 */
export function QuestionStatisticsPanel({ question, state }: QuestionStatisticsPanelProps) {
  const { t } = useTranslation('questions')
  const answered = state.answered
  const stats = useQuestionStatistics(question.id, answered !== null)

  if (!answered) return <QuestionLockedPanel message={t('statistics.locked')} />
  if (stats.isError) return <QuestionPanelError onRetry={() => void stats.refetch()} />
  if (!stats.data) return <QuestionPanelLoading />

  const view = buildStatisticsView(
    stats.data,
    answered.correction.correctIndex,
    question.alternatives.length,
  )
  if (view.total === 0) {
    return <p className="text-muted-foreground py-6 text-sm">{t('statistics.empty')}</p>
  }

  return (
    <div className="flex flex-col gap-4 py-2">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-2xl font-semibold tabular-nums">
          {t('statistics.accuracy', { percent: view.accuracy })}
        </span>
        <span className="text-muted-foreground text-sm tabular-nums">
          {t('statistics.total', { count: view.total })}
        </span>
      </p>

      <ul className="flex flex-col gap-2.5">
        {view.alternatives.map((item) => {
          const letter = ALTERNATIVE_LETTERS[item.index]
          const isMine = item.index === answered.choiceIndex
          return (
            <li key={item.index} className="flex flex-col gap-1 text-sm">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="sr-only">
                  {t('statistics.alternative', {
                    letter,
                    percent: item.percent,
                    count: item.count,
                  })}
                </span>
                <span aria-hidden="true" className="w-4 font-semibold">
                  {letter}
                </span>
                <span aria-hidden="true" className="tabular-nums">
                  {item.percent}%
                </span>
                <span aria-hidden="true" className="text-muted-foreground text-xs tabular-nums">
                  ({item.count})
                </span>
                {item.correct && (
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CircleCheck aria-hidden="true" className="size-3.5" />
                    {t('statistics.correct')}
                  </span>
                )}
                {isMine && (
                  <span className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
                    <UserRound aria-hidden="true" className="size-3.5" />
                    {t('statistics.yours')}
                  </span>
                )}
              </div>
              <div aria-hidden="true" className="bg-muted h-2 w-full overflow-hidden rounded">
                <div
                  className={cn(
                    'h-full rounded',
                    item.correct ? 'bg-emerald-500' : 'bg-primary/50',
                  )}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
