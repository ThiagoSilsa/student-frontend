// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { BookOpen, CircleCheck, ListChecks, Play } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { questionsShortcutSearch } from '#/shared/lib/questions-shortcut.lib'

// Types
import type { NotebookErrorItemProps } from '../types/notebooks-components.types'

/**
 * Uma questão do caderno de erros (regras de Cadernos, §5.7): o código, o
 * assunto principal, quantas vezes o aluno errou e se já recuperou, com
 * "Resolver só esta questão" (§5.8), "Resolver o assunto" (§5.9; em "Todas as
 * questões" quando o servidor diz, §5.14) e, quando o assunto tem conteúdo no
 * Aprendizado do curso ativo, "Estudar assunto" (§5.10).
 */
export function NotebookErrorItem({ notebookId, item, rank }: NotebookErrorItemProps) {
  const { t, i18n } = useTranslation('notebooks')
  const { topic } = item

  return (
    <article className="bg-card flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
        >
          {rank}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold">
            <span className="tabular-nums">{t('errors.code', { code: item.code })}</span>
            {item.recovered && (
              <Badge variant="secondary" className="gap-1">
                <CircleCheck aria-hidden="true" className="size-3.5 text-emerald-600" />
                {t('errors.recovered-badge')}
              </Badge>
            )}
          </h3>
          <p className="text-sm">
            {topic.name}
            <span className="text-muted-foreground"> · {topic.disciplineName}</span>
          </p>
          <p className="text-muted-foreground text-xs">
            {t('errors.count', { count: item.errorCount })}
            {item.lastErrorAt &&
              ` · ${t('errors.last', { date: formatDayMonthYear(item.lastErrorAt, i18n.language) })}`}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:shrink-0 sm:justify-end">
        <Button asChild size="sm" variant="outline">
          <Link
            to="/notebooks/$notebookId"
            params={{ notebookId }}
            search={{ questionId: item.questionId }}
            aria-label={t('errors.solve-question-label', { code: item.code })}
          >
            <Play aria-hidden="true" className="size-4" />
            {t('errors.solve-question')}
          </Link>
        </Button>
        {topic.questionCount > 0 ? (
          <Button asChild size="sm" variant="outline">
            <Link
              to="/questions"
              search={questionsShortcutSearch({ topicIds: [topic.id] }, topic.questionsScope)}
              aria-label={t(
                topic.questionsScope === 'all'
                  ? 'errors.solve-topic-all-label'
                  : 'errors.solve-topic-label',
                { topic: topic.name, count: topic.questionCount },
              )}
            >
              <ListChecks aria-hidden="true" className="size-4" />
              {t('errors.solve-topic', { count: topic.questionCount })}
            </Link>
          </Button>
        ) : (
          <Button size="sm" variant="outline" disabled>
            {t('errors.solve-topic-none')}
          </Button>
        )}
        {topic.learn && (
          <Button asChild size="sm" variant="outline">
            <Link
              to="/learn"
              search={{
                topicId: topic.id,
                ...(topic.learn.summaryId ? { summaryId: topic.learn.summaryId } : {}),
              }}
              aria-label={t('errors.study-topic-label', { topic: topic.name })}
            >
              <BookOpen aria-hidden="true" className="size-4" />
              {t('errors.study-topic')}
            </Link>
          </Button>
        )}
      </div>
    </article>
  )
}
