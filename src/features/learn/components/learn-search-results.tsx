// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { ArticleExcerpt } from './article-excerpt'
import { DoctrineBadge } from './doctrine-badge'
import { HighlightedText } from './highlighted-text'

// Types
import type { LearnSearchResultsProps } from '../types/learn-components.types'

/**
 * O resultado da busca (regras de Aprendizado, §7.2): quantos pontos, os
 * pontos por resumo com o termo realçado e "Abrir o resumo".
 */
export function LearnSearchResults({ result, onOpenSummary }: LearnSearchResultsProps) {
  const { t } = useTranslation('learn')
  const shown = result.groups.reduce((sum, group) => sum + group.points.length, 0)

  return (
    <section aria-live="polite" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">
          {result.total > 0
            ? t('search.found', { count: result.total, query: result.query })
            : t('search.none', { query: result.query })}
        </h2>
        {result.total === 0 && (
          <p className="text-muted-foreground text-sm">{t('search.none-hint')}</p>
        )}
        {result.truncated && (
          <p className="text-muted-foreground text-sm">
            {t('search.truncated', { shown, total: result.total })}
          </p>
        )}
      </div>
      {result.groups.map((group) => (
        <article
          key={group.summaryId}
          className="bg-card flex flex-col gap-3 rounded-xl border p-4"
        >
          <h3 className="font-semibold">
            {group.topicName} · {group.summaryTitle}{' '}
            <small className="text-muted-foreground font-normal">
              ({t('search.group-count', { count: group.points.length })})
            </small>
          </h3>
          <ul className="ml-5 flex list-disc flex-col gap-2 text-sm">
            {group.points.map((point, index) => (
              <li key={index} className="leading-relaxed">
                {point.doctrine && <DoctrineBadge />}
                <HighlightedText text={point.text} query={result.query} />
                <ArticleExcerpt
                  article={point.article}
                  excerpts={point.excerpts}
                  doctrine={point.doctrine}
                />
              </li>
            ))}
          </ul>
          <Button
            variant="link"
            size="sm"
            className="h-auto self-start px-0"
            onClick={() => onOpenSummary(group.topicId, group.summaryId)}
          >
            {t('search.open-summary')}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </article>
      ))}
    </section>
  )
}
