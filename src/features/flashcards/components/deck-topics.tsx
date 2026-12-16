// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { DisclosureGroup } from '#/shared/components/disclosure-group'
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'

// Lib
import { deckDisciplineTotals } from '../lib/deck-nav.lib'

// Types
import type { FlashcardCounts } from '../types/flashcards.types'
import type { DeckTopicsProps } from '../types/flashcards-components.types'

/** As situações dos cards (§3.7) e os vencidos, só as que têm card. */
function CountBadges({ counts }: { counts: FlashcardCounts }) {
  const { t } = useTranslation('flashcards')
  return (
    <>
      {counts.new > 0 && (
        <Badge variant="outline" className="text-sky-700 dark:text-sky-300">
          {t('status.new')}: {counts.new}
        </Badge>
      )}
      {counts.learning > 0 && (
        <Badge variant="outline" className="text-amber-700 dark:text-amber-300">
          {t('status.learning')}: {counts.learning}
        </Badge>
      )}
      {counts.mastered > 0 && (
        <Badge variant="outline" className="text-emerald-700 dark:text-emerald-300">
          {t('status.mastered')}: {counts.mastered}
        </Badge>
      )}
      {counts.due > 0 && <Badge>{t('deck.due', { count: counts.due })}</Badge>}
    </>
  )
}

/**
 * O baralho do curso por disciplina e assunto (regras de Flashcards, §2.2),
 * com as situações de cada assunto e "Estudar este assunto" (§5.1). As
 * disciplinas começam fechadas e mostram as contagens também fechadas (§2.4).
 */
export function DeckTopics({ disciplines, openIds, onToggle }: DeckTopicsProps) {
  const { t } = useTranslation('flashcards')

  return (
    <section className="flex flex-col gap-4" aria-labelledby="flashcards-deck-title">
      <h2 id="flashcards-deck-title" className="text-lg font-semibold">
        {t('deck.title')}
      </h2>
      {disciplines.map((discipline) => {
        const totals = deckDisciplineTotals(discipline)
        return (
          <DisclosureGroup
            key={discipline.id}
            headingLevel={3}
            title={discipline.name}
            meta={
              <span className="flex flex-wrap items-center gap-1.5">
                <span>
                  {t('deck.topics', { count: totals.topics })} ·{' '}
                  {t('deck.cards', { count: totals.counts.total })}
                </span>
                <CountBadges counts={totals.counts} />
              </span>
            }
            open={openIds.includes(discipline.id)}
            onToggle={() => onToggle(discipline.id)}
          >
            <ul className="bg-card divide-y rounded-xl border">
              {discipline.topics.map((topic) => (
                <li
                  key={topic.id}
                  className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="font-medium">{topic.name}</p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-muted-foreground">
                        {t('deck.cards', { count: topic.counts.total })}
                      </span>
                      <CountBadges counts={topic.counts} />
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline" className="shrink-0">
                    <Link
                      to="/flashcards"
                      search={{ study: 'topic', topicId: topic.id, open: openIds }}
                      aria-label={t('deck.study-topic-label', { topic: topic.name })}
                    >
                      {t('deck.study-topic')}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </DisclosureGroup>
        )
      })}
    </section>
  )
}
