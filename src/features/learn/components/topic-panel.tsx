// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ListTree, Network } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { MindMapView } from './mind-map-view'
import { TopicSummaries } from './topic-summaries'

// Types
import type { TopicPanelProps } from '../types/learn-components.types'

/**
 * O assunto aberto (regras de Aprendizado, §2.3): o nome, a disciplina e o
 * botão do mapa; os resumos ou o mapa mental (§6.1).
 */
export function TopicPanel({ topic, view, focusSummaryId, onViewChange }: TopicPanelProps) {
  const { t } = useTranslation('learn')
  // §6.1: o assunto que só tem mapa abre no mapa.
  const showMap = topic.mindMap !== null && (view === 'map' || topic.summaries.length === 0)

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-labelledby="learn-topic-title">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-muted-foreground text-xs font-medium uppercase">
            {topic.disciplineName}
          </p>
          <h2 id="learn-topic-title" className="text-xl font-semibold">
            {topic.name}
          </h2>
        </div>
        {topic.mindMap &&
          (showMap ? (
            topic.summaries.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => onViewChange('summaries')}>
                <ListTree aria-hidden="true" className="size-4" />
                {t('topic.back-to-summaries')}
              </Button>
            )
          ) : (
            <Button variant="outline" size="sm" onClick={() => onViewChange('map')}>
              <Network aria-hidden="true" className="size-4" />
              {t('topic.open-map')}
            </Button>
          ))}
      </header>
      {showMap && topic.mindMap ? (
        <MindMapView
          map={topic.mindMap}
          onOpenSummary={(summaryId) => onViewChange('summaries', summaryId)}
        />
      ) : (
        <TopicSummaries
          key={`${topic.id}-${focusSummaryId ?? ''}`}
          summaries={topic.summaries}
          focusSummaryId={focusSummaryId}
        />
      )}
    </section>
  )
}
