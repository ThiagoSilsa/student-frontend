// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX, ListX } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { MostMissedQuestion } from '../types/performance.types'

/** A última resposta, certa ou errada, com ícone e texto (§6.2). */
function LastResult({ correct }: { correct: boolean }) {
  const { t } = useTranslation('performance')
  const Icon = correct ? CircleCheck : CircleX
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium',
        correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400',
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {t(correct ? 'missed.last-correct' : 'missed.last-wrong')}
    </span>
  )
}

/** Uma das questões mais erradas, com "Ver suas respostas" (§6.2 e §6.3). */
function MissedItem({ item }: { item: MostMissedQuestion }) {
  const { t, i18n } = useTranslation('performance')
  const locale = languageTag(i18n.language)

  return (
    <li className="flex flex-col gap-2 border-t px-1 py-3 first:border-t-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className="text-foreground font-mono font-semibold">
          {t('missed.code', { code: item.code })}
        </span>
        <span className="text-muted-foreground">
          {item.disciplineName} · {item.topicName}
        </span>
      </div>
      <p className="text-sm">{item.statementPreview}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="text-sm font-medium tabular-nums">
          {t('missed.errors', { count: item.attempts, wrong: item.wrong })}
        </span>
        <LastResult correct={item.lastCorrect} />
      </div>
      <details>
        <summary className="text-primary cursor-pointer text-sm font-medium">
          {t('missed.history')}
        </summary>
        <ol aria-label={t('missed.history-label')} className="mt-2 flex flex-col gap-1 text-sm">
          {item.history.map((attempt, index) => (
            <li key={`${attempt.answeredAt}-${index}`} className="text-muted-foreground">
              {t('missed.answer', {
                date: formatDateTime(attempt.answeredAt, locale),
                letter: String.fromCharCode(65 + attempt.choiceIndex),
                result: t(attempt.correct ? 'missed.right' : 'missed.wrong'),
                origin: t(`missed.origin.${attempt.origin}`),
              })}
            </li>
          ))}
        </ol>
      </details>
    </li>
  )
}

/** As questões que o aluno mais erra (regras de Desempenho, §6). */
export function MostMissedList({ items }: { items: readonly MostMissedQuestion[] }) {
  const { t } = useTranslation('performance')

  return (
    <SectionCard icon={ListX} title={t('missed.title')} description={t('missed.subtitle')}>
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('missed.empty')}</p>
      ) : (
        <ol className="flex flex-col">
          {items.map((item) => (
            <MissedItem key={item.questionId} item={item} />
          ))}
        </ol>
      )}
    </SectionCard>
  )
}
