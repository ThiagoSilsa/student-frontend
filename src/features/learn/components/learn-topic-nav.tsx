// React
import { useId } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronDown, Network } from 'lucide-react'

// Components
import { Progress } from '#/shared/components/ui/progress'

// Lib
import { cn } from '#/shared/lib/utils'
import { disciplineTotals } from '../lib/learn-nav.lib'

// Types
import type { LearnTopicNavProps } from '../types/learn-components.types'

/**
 * As disciplinas do curso, fechadas, e os assuntos com resumo ou mapa de cada
 * uma, com os revisados (regras de Aprendizado, §2.2 e §2.5). Cada disciplina
 * abre e fecha pelo cabeçalho; o assunto aberto fica marcado.
 */
export function LearnTopicNav({
  disciplines,
  activeTopicId,
  openIds,
  onToggle,
  onSelect,
}: LearnTopicNavProps) {
  const { t } = useTranslation('learn')
  // A lista aparece duas vezes na página (celular e tela larga): ids únicos.
  const baseId = useId()

  return (
    <nav aria-label={t('nav.label')} className="flex flex-col gap-2">
      {disciplines.map((discipline) => {
        const open = openIds.includes(discipline.id)
        const totals = disciplineTotals(discipline)
        const listId = `${baseId}-${discipline.id}`
        return (
          <section key={discipline.id} className="flex flex-col gap-1.5">
            <h2>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                onClick={() => onToggle(discipline.id)}
                className={cn(
                  'flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left transition-colors',
                  'hover:bg-accent/60 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                  open ? 'bg-accent/40' : 'bg-card',
                )}
              >
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
                    !open && '-rotate-90',
                  )}
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm leading-snug font-semibold">{discipline.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {t('nav.topics', { count: totals.topics })}
                    {totals.summaries > 0 &&
                      ` · ${t('nav.reviewed', { reviewed: totals.reviewed, total: totals.summaries })}`}
                  </span>
                </span>
              </button>
            </h2>
            {open && (
              <ul id={listId} className="flex flex-col gap-1 pl-3">
                {discipline.topics.map((topic) => {
                  const active = topic.id === activeTopicId
                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        aria-current={active ? 'true' : undefined}
                        onClick={() => onSelect(topic.id)}
                        className={cn(
                          'flex w-full flex-col gap-1.5 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                          active
                            ? 'border-primary bg-primary/10'
                            : 'hover:bg-accent/60 border-transparent',
                        )}
                      >
                        <span className="leading-snug font-medium">{topic.name}</span>
                        {topic.summaryCount > 0 ? (
                          <>
                            <Progress
                              value={(topic.reviewedCount / topic.summaryCount) * 100}
                              className="h-1.5"
                              aria-hidden="true"
                            />
                            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                              {t('nav.reviewed', {
                                reviewed: topic.reviewedCount,
                                total: topic.summaryCount,
                              })}
                              {topic.hasMindMap && (
                                <Network aria-hidden="true" className="size-3.5" />
                              )}
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-xs">{t('nav.map-only')}</span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </nav>
  )
}
