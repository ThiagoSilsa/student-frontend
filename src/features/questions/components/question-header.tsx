// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { formatCivilDate } from '#/shared/lib/civil-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'
import { otherTopicLabels } from '../lib/question-trail.lib'

// Types
import type { QuestionHeaderProps } from '../types/questions-components.types'

/**
 * O cabeçalho da questão (regras de Questões, §4.2): o código, a trilha do
 * assunto principal e os outros assuntos (§4.14), a prova (ou "Inédita"), a
 * dificuldade, o formato e o resultado das vezes anteriores, sem contar esta
 * visita.
 */
export function QuestionHeader({ question, action }: QuestionHeaderProps) {
  const { t, i18n } = useTranslation('questions')
  const locale = languageTag(i18n.language)
  const previous = question.previousAnswers

  const trail = [question.discipline.name, question.topic.name, question.subtopic?.name].filter(
    (item): item is string => Boolean(item),
  )
  const others = otherTopicLabels(question)
  const exam =
    question.origin === 'original'
      ? []
      : [
          [t('header.board'), question.board],
          [t('header.year'), question.year === null ? null : String(question.year)],
          [t('header.organization'), question.organization],
          [t('header.position'), question.position],
        ].filter((item): item is [string, string] => item[1] !== null)

  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-mono text-sm font-semibold">
            {t('header.code', { code: question.code })}
          </h2>
          <nav aria-label={t('header.trail')}>
            <ol className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-sm">
              {trail.map((item, index) => (
                <li key={item} className="flex items-center gap-1.5">
                  {index > 0 && <span aria-hidden="true">›</span>}
                  <span className={cn(index === 1 && 'text-foreground font-medium')}>{item}</span>
                </li>
              ))}
            </ol>
          </nav>
          {others.length > 0 && (
            <p className="text-muted-foreground text-xs">
              <span className="font-medium">{t('header.also-in')}</span> {others.join('; ')}
            </p>
          )}
        </div>
        {action}
      </div>

      <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
        {question.origin === 'original' ? (
          <div>
            <dt className="sr-only">{t('filters.origin')}</dt>
            <dd>
              <Badge variant="secondary">{t('header.original')}</Badge>
            </dd>
          </div>
        ) : (
          exam.map(([label, value]) => (
            <div key={label} className="flex gap-1">
              <dt className="text-muted-foreground">{label}:</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))
        )}
        <div className="flex gap-1">
          <dt className="text-muted-foreground">{t('header.difficulty')}:</dt>
          <dd className="font-medium">{t(`difficulty.${question.difficulty}`)}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="text-muted-foreground">{t('header.format')}:</dt>
          <dd className="font-medium">
            {t(`format.${question.format}`, { defaultValue: question.format })}
          </dd>
        </div>
      </dl>

      {previous && (
        <p
          className={cn(
            'flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium',
            previous.lastCorrect
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
              : 'bg-red-500/10 text-red-700 dark:text-red-400',
          )}
        >
          {previous.lastCorrect ? (
            <CircleCheck aria-hidden="true" className="size-3.5" />
          ) : (
            <CircleX aria-hidden="true" className="size-3.5" />
          )}
          {t(previous.lastCorrect ? 'header.previous-correct' : 'header.previous-wrong', {
            date: formatCivilDate(previous.lastAnsweredAt, locale, {
              day: '2-digit',
              month: '2-digit',
            }),
          })}
          {previous.count > 1 &&
            ` · ${t('header.previous-count', { correct: previous.correctCount, count: previous.count })}`}
        </p>
      )}
    </header>
  )
}
