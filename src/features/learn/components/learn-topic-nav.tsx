// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Network } from 'lucide-react'

// Components
import { DisclosureGroup } from '#/shared/components/disclosure-group'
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

  return (
    <nav aria-label={t('nav.label')} className="flex flex-col gap-2">
      {disciplines.map((discipline) => {
        const totals = disciplineTotals(discipline)
        return (
          <DisclosureGroup
            key={discipline.id}
            title={discipline.name}
            meta={`${t('nav.topics', { count: totals.topics })}${
              totals.summaries > 0
                ? ` · ${t('nav.reviewed', { reviewed: totals.reviewed, total: totals.summaries })}`
                : ''
            }`}
            open={openIds.includes(discipline.id)}
            onToggle={() => onToggle(discipline.id)}
          >
            <ul className="flex flex-col gap-1 pl-3">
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
          </DisclosureGroup>
        )
      })}
    </nav>
  )
}
