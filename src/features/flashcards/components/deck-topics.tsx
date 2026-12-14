// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'

// Types
import type { DeckTopicsProps } from '../types/flashcards-components.types'

/**
 * O baralho do curso por disciplina e assunto (regras de Flashcards, §2.2),
 * com as situações de cada assunto e "Estudar este assunto" (§5.1).
 */
export function DeckTopics({ disciplines }: DeckTopicsProps) {
  const { t } = useTranslation('flashcards')

  return (
    <section className="flex flex-col gap-4" aria-labelledby="flashcards-deck-title">
      <h2 id="flashcards-deck-title" className="text-lg font-semibold">
        {t('deck.title')}
      </h2>
      {disciplines.map((discipline) => (
        <section key={discipline.id} className="flex flex-col gap-2">
          <h3 className="text-muted-foreground text-sm font-medium uppercase">{discipline.name}</h3>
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
                    {topic.counts.new > 0 && (
                      <Badge variant="outline" className="text-sky-700 dark:text-sky-300">
                        {t('status.new')}: {topic.counts.new}
                      </Badge>
                    )}
                    {topic.counts.learning > 0 && (
                      <Badge variant="outline" className="text-amber-700 dark:text-amber-300">
                        {t('status.learning')}: {topic.counts.learning}
                      </Badge>
                    )}
                    {topic.counts.mastered > 0 && (
                      <Badge variant="outline" className="text-emerald-700 dark:text-emerald-300">
                        {t('status.mastered')}: {topic.counts.mastered}
                      </Badge>
                    )}
                    {topic.counts.due > 0 && (
                      <Badge>{t('deck.due', { count: topic.counts.due })}</Badge>
                    )}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline" className="shrink-0">
                  <Link
                    to="/flashcards"
                    search={{ study: 'topic', topicId: topic.id }}
                    aria-label={t('deck.study-topic-label', { topic: topic.name })}
                  >
                    {t('deck.study-topic')}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
