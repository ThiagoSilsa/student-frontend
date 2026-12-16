// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Hooks
import { useQuestionHistory } from '../hooks/use-question-details'

// Components
import { QuestionPanelError, QuestionPanelLoading } from './question-panel-state'

// Lib
import { summarizeHistory } from '../lib/question-history.lib'
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'

// Constants
import { ALTERNATIVE_LETTERS } from '#/shared/components/question-view'

// Types
import type { QuestionPanelProps } from '../types/questions-components.types'

/**
 * A aba Histórico (regras de Questões, §8): as respostas do próprio aluno,
 * da mais recente à mais antiga, com a origem quando não é Questões.
 */
export function QuestionHistoryPanel({ questionId }: QuestionPanelProps) {
  const { t, i18n } = useTranslation('questions')
  const locale = languageTag(i18n.language)
  const history = useQuestionHistory(questionId)

  if (history.isError) return <QuestionPanelError onRetry={() => void history.refetch()} />
  if (!history.data) return <QuestionPanelLoading />

  const { answers } = history.data
  if (answers.length === 0) {
    return <p className="text-muted-foreground py-6 text-sm">{t('history.empty')}</p>
  }
  const summary = summarizeHistory(answers)

  return (
    <div className="flex flex-col gap-3 py-2 text-sm">
      <p className="text-muted-foreground">
        {t('history.summary', { count: summary.total, correct: summary.correct })}
      </p>
      <ul className="flex flex-col gap-1.5">
        {answers.map((answer) => {
          const origin = t(`history.origin.${answer.origin}`)
          return (
            <li key={answer.id} className="flex flex-wrap items-center gap-x-2">
              {answer.correct ? (
                <CircleCheck aria-hidden="true" className="size-4 text-emerald-600" />
              ) : (
                <CircleX aria-hidden="true" className="size-4 text-red-600" />
              )}
              <span>
                {t('history.item', {
                  date: formatDayMonthYear(answer.answeredAt, locale),
                  letter: ALTERNATIVE_LETTERS[answer.choiceIndex] ?? '?',
                })}
                {origin && ` ${origin}`}
                {' · '}
                <span className="font-medium">
                  {answer.correct ? t('history.correct') : t('history.wrong')}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
