// React
import { useEffect, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { SummaryPanel } from './summary-panel'

// Constants
import { summaryElementId } from '../constants/learn.constants'

// Lib
import { hasPracticeExamples } from '../lib/summary-examples.lib'

// Types
import type { TopicSummariesProps } from '../types/learn-components.types'

/**
 * Os resumos do assunto em sanfona (regras de Aprendizado, §3.1), com "Abrir
 * todos", "Fechar todos" e o botão das histórias "Na prática" (§3.5). O resumo
 * pedido pelo endereço (do mapa, da busca) chega aberto e à vista (§6.3):
 * quem o pede troca a `key`.
 */
export function TopicSummaries({ summaries, focusSummaryId }: TopicSummariesProps) {
  const { t } = useTranslation('learn')
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(focusSummaryId ? [focusSummaryId] : []),
  )
  const [examplesOpen, setExamplesOpen] = useState(false)
  // Trocar o botão das histórias refaz os resumos, que abrem as histórias de novo.
  const [examplesVersion, setExamplesVersion] = useState(0)
  const withExamples = hasPracticeExamples(summaries)

  useEffect(() => {
    if (!focusSummaryId) return
    document
      .getElementById(summaryElementId(focusSummaryId))
      ?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [focusSummaryId])

  const toggle = (summaryId: string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(summaryId)) next.delete(summaryId)
      else next.add(summaryId)
      return next
    })

  const toggleExamples = () => {
    setExamplesOpen((value) => !value)
    setExamplesVersion((value) => value + 1)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <Button
          variant="link"
          size="sm"
          className="h-auto px-0"
          onClick={() => setOpen(new Set(summaries.map((summary) => summary.id)))}
        >
          {t('topic.open-all')}
        </Button>
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
        <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setOpen(new Set())}>
          {t('topic.close-all')}
        </Button>
        {withExamples && (
          <>
            <span aria-hidden="true" className="text-muted-foreground">
              ·
            </span>
            <Button
              variant="link"
              size="sm"
              className="h-auto px-0"
              aria-pressed={examplesOpen}
              onClick={toggleExamples}
            >
              {examplesOpen ? t('topic.close-examples') : t('topic.open-examples')}
            </Button>
          </>
        )}
      </div>
      {withExamples && <p className="text-muted-foreground text-xs">{t('topic.examples-note')}</p>}
      {summaries.map((summary) => (
        <SummaryPanel
          key={`${summary.id}-${examplesVersion}`}
          summary={summary}
          open={open.has(summary.id)}
          examplesOpen={examplesOpen}
          onToggle={() => toggle(summary.id)}
        />
      ))}
    </div>
  )
}
