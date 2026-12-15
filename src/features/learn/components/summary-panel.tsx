// React
import { useId } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { CheckCircle2, ChevronDown, Circle, Dumbbell } from 'lucide-react'

// Hooks
import { useSetSummaryReviewed } from '../hooks/use-learn'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { PracticeExample } from './practice-example'
import { StudyPointItem } from './study-point-item'
import { SummaryTable } from './summary-table'

// Constants
import { summaryElementId } from '../constants/learn.constants'

// Lib
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { SummaryPanelProps } from '../types/learn-components.types'

/**
 * Um resumo na sanfona do assunto (regras de Aprendizado, §3): o cabeçalho
 * com o número, o título, os artigos e o selo de revisado; aberto, a ideia,
 * as seções, as pegadinhas, o "Para lembrar" e as ações (§4 e §5).
 */
export function SummaryPanel({ summary, open, examplesOpen, onToggle }: SummaryPanelProps) {
  const { t, i18n } = useTranslation('learn')
  const bodyId = useId()
  const setReviewed = useSetSummaryReviewed()
  const reviewedOn = summary.review
    ? formatDayMonthYear(summary.review.reviewedAt, languageTag(i18n.language))
    : null
  const { practice } = summary

  return (
    <article id={summaryElementId(summary.id)} className="bg-card scroll-mt-4 rounded-xl border">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="hover:bg-accent/40 focus-visible:ring-ring flex w-full items-start gap-3 rounded-xl px-4 py-3 text-left focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {summary.order}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-semibold">{summary.title}</span>
            <span className="text-muted-foreground text-xs">
              {summary.articles} · {t('summary.points', { count: summary.pointCount })}
            </span>
          </span>
          {summary.review && (
            <Badge variant="success" className="shrink-0">
              {t('summary.reviewed-badge')}
            </Badge>
          )}
          <ChevronDown
            aria-hidden="true"
            className={cn('mt-1 size-4 shrink-0 transition-transform', open && 'rotate-180')}
          />
        </button>
      </h3>

      {open && (
        <div id={bodyId} className="flex flex-col gap-5 border-t px-4 py-4">
          <div className="bg-primary/5 border-primary/20 rounded-lg border px-4 py-3">
            <RichText text={summary.idea} className="leading-relaxed" />
          </div>

          {summary.sections.map((section, index) => (
            <section key={index} className="flex flex-col gap-2">
              <h4 className="font-semibold">{section.title}</h4>
              {section.items && (
                <ul className="ml-5 flex list-disc flex-col gap-2 text-sm">
                  {section.items.map((item, itemIndex) => (
                    <StudyPointItem
                      key={itemIndex}
                      text={item.text}
                      article={item.article}
                      excerpts={item.excerpts}
                      doctrine={item.doctrine === true}
                      example={item.example ?? null}
                      examplesOpen={examplesOpen}
                    />
                  ))}
                </ul>
              )}
              {section.table && (
                <SummaryTable columns={section.table.columns} rows={section.table.rows} />
              )}
              {section.example && (
                <PracticeExample text={section.example} defaultOpen={examplesOpen} />
              )}
            </section>
          ))}

          {summary.pitfalls.length > 0 && (
            <section className="flex flex-col gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3">
              <h4 className="font-semibold text-red-700 dark:text-red-300">
                {t('summary.pitfalls')}
              </h4>
              <ul className="ml-5 flex list-disc flex-col gap-2 text-sm">
                {summary.pitfalls.map((item, index) => (
                  <StudyPointItem
                    key={index}
                    text={item.text}
                    article={item.article}
                    excerpts={item.excerpts}
                    doctrine={item.doctrine === true}
                    example={item.example ?? null}
                    examplesOpen={examplesOpen}
                  />
                ))}
              </ul>
            </section>
          )}

          {summary.mnemonic && (
            <p className="text-sm">
              <strong>{t('summary.mnemonic')}</strong>{' '}
              <RichText as="inline" text={summary.mnemonic} />
            </p>
          )}

          <div className="flex flex-wrap gap-2 border-t pt-4">
            {practice.questionCount > 0 ? (
              <Button asChild size="sm">
                <Link
                  to="/questions"
                  // Os filtros de Questões são listas (regras de Questões, §3.11).
                  search={{
                    topicIds: [practice.topicId],
                    subtopicIds: practice.subtopicId ? [practice.subtopicId] : undefined,
                  }}
                >
                  <Dumbbell aria-hidden="true" className="size-4" />
                  {t('summary.train', { count: practice.questionCount })}
                </Link>
              </Button>
            ) : (
              <Button size="sm" disabled>
                <Dumbbell aria-hidden="true" className="size-4" />
                {t('summary.train-none')}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              aria-pressed={summary.review !== null}
              aria-label={
                reviewedOn ? t('summary.reviewed-on-label', { date: reviewedOn }) : undefined
              }
              disabled={setReviewed.isPending}
              onClick={() =>
                setReviewed.mutate({ summaryId: summary.id, reviewed: summary.review === null })
              }
              className={cn(
                summary.review && 'border-emerald-500/60 text-emerald-700 dark:text-emerald-300',
              )}
            >
              {summary.review ? (
                <CheckCircle2 aria-hidden="true" className="size-4" />
              ) : (
                <Circle aria-hidden="true" className="size-4" />
              )}
              {reviewedOn
                ? t('summary.reviewed-on', { date: reviewedOn })
                : t('summary.mark-reviewed')}
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
