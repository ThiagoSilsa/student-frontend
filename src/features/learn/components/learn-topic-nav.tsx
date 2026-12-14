// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Network } from 'lucide-react'

// Components
import { Progress } from '#/shared/components/ui/progress'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { LearnTopicNavProps } from '../types/learn-components.types'

/**
 * As disciplinas do curso e os assuntos com resumo ou mapa, com os revisados
 * (regras de Aprendizado, §2.2). O assunto aberto fica marcado.
 */
export function LearnTopicNav({ disciplines, activeTopicId, onSelect }: LearnTopicNavProps) {
  const { t } = useTranslation('learn')

  return (
    <nav aria-label={t('nav.label')} className="flex flex-col gap-4">
      {disciplines.map((discipline) => (
        <section key={discipline.id} className="flex flex-col gap-1.5">
          <h2 className="text-muted-foreground px-2 text-xs font-medium uppercase">
            {discipline.name}
          </h2>
          <ul className="flex flex-col gap-1">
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
                          {topic.hasMindMap && <Network aria-hidden="true" className="size-3.5" />}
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
        </section>
      ))}
    </nav>
  )
}
