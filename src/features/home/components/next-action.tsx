// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { BookOpen, Dumbbell } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { describeAnsweredAt } from '../lib/answered-at.lib'
import { nextActionLinks } from '../lib/next-action.lib'

// Types
import type { HomeContinueStudying } from '../types/home.types'

interface NextActionProps {
  /** Onde o aluno parou, ou `null` sem resposta. */
  last: HomeContinueStudying | null
  today: string
  /** Sem curso ativo, o texto do começo é outro e não há "Estudar" (§4.2 e §2.11). */
  hasCourse: boolean
}

/**
 * A próxima ação (regras do Início, §4.1 e §4.2): o assunto em que o aluno
 * parou e os dois caminhos, "Resolver questões" e "Estudar". Sem curso, só
 * "Resolver questões": o Aprendizado pede um curso (§2.11; D65).
 */
export function NextAction({ last, today, hasCourse }: NextActionProps) {
  const { t, i18n } = useTranslation('home')
  const links = nextActionLinks(last)
  const when = last ? describeAnsweredAt(last.answeredAt, today, i18n.language) : null

  return (
    <section aria-labelledby="home-next-action" className="flex flex-col gap-3">
      <h3
        id="home-next-action"
        className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
      >
        {t('next.title')}
      </h3>
      {last && when ? (
        <div className="flex flex-col gap-0.5">
          <p className="text-muted-foreground text-sm">
            {t('next.where')} · {last.disciplineName}
          </p>
          <p className="text-base leading-snug font-semibold">{last.topicName}</p>
          <p className="text-muted-foreground text-sm">
            {when.kind === 'days-ago'
              ? t('next.days-ago', { count: when.days })
              : t(`next.${when.kind}`, { time: when.time })}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          {hasCourse ? t('next.empty') : t('next.empty-no-course')}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {/* Os filtros de Questões são listas (regras de Questões, §3.11; D36). */}
        <Button asChild size="sm">
          <Link
            to="/questions"
            search={links.questions}
            aria-label={last ? t('next.solve-label', { topic: last.topicName }) : undefined}
          >
            <Dumbbell aria-hidden="true" />
            {t('next.solve')}
          </Link>
        </Button>
        {hasCourse ? (
          <Button asChild size="sm" variant="outline">
            <Link
              to="/learn"
              search={links.learn}
              aria-label={last ? t('next.study-label', { topic: last.topicName }) : undefined}
            >
              <BookOpen aria-hidden="true" />
              {t('next.study')}
            </Link>
          </Button>
        ) : null}
      </div>
    </section>
  )
}
