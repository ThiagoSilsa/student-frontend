// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleX } from 'lucide-react'

// Lib
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'
import { formatPoints } from '../lib/mock-exam-result.lib'

// Types
import type { CutoffCondition } from '../types/mock-exams.types'
import type { CutoffResultProps } from '../types/mock-exams-components.types'

/**
 * As condições do corte, cada uma com o resultado, e o veredito (regras de
 * Simulados, §6.2 a §6.4).
 */
export function CutoffResult({ result }: CutoffResultProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  const points = (value: number) => formatPoints(value, locale)
  const list = (names: readonly string[]) =>
    new Intl.ListFormat(locale, { type: 'conjunction' }).format(names)

  const describe = (condition: CutoffCondition): string => {
    if (condition.kind === 'percent') {
      return t('conditions.percent', {
        percent: points(condition.percent),
        points: points(result.points),
        max: points(result.maxPoints),
        required: points(condition.required),
      })
    }
    if (condition.kind === 'points') {
      return t('conditions.points', {
        points: points(result.points),
        required: points(condition.required),
      })
    }
    const base = t('conditions.line-minimum', {
      count: condition.minimum,
      lines: list(condition.lines),
    })
    return condition.failing.length > 0
      ? `${base} ${t('conditions.failing', { lines: list(condition.failing) })}`
      : base
  }

  const failed = result.conditions.filter((condition) => !condition.achieved)
  const missing = result.complete
    ? null
    : t('verdict-text.incomplete', {
        max: points(result.maxPoints),
        total: points(result.totalPoints),
        sections: list(result.missingSections),
      })

  if (result.verdict === null) {
    return <p className="text-muted-foreground text-sm">{t('verdict-text.no-cutoff')}</p>
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2 text-sm">
        {result.conditions.map((condition) => (
          <li key={`${condition.kind}-${describe(condition)}`} className="flex items-start gap-2">
            {condition.achieved ? (
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            ) : (
              <CircleX aria-hidden="true" className="text-destructive mt-0.5 size-4 shrink-0" />
            )}
            <span>
              <span className="sr-only">
                {condition.achieved ? t('conditions.met') : t('conditions.not-met')}:{' '}
              </span>
              {describe(condition)}
            </span>
          </li>
        ))}
      </ul>
      <p
        className={cn(
          'rounded-lg border px-4 py-3 text-sm',
          result.verdict === 'passed' &&
            'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
          result.verdict === 'failed' && 'border-destructive/40 bg-destructive/10 text-destructive',
          result.verdict === 'inconclusive' && 'bg-muted/50',
        )}
      >
        <strong>{t(`verdict.${result.verdict}`)}:</strong>{' '}
        {result.verdict === 'failed'
          ? t('verdict-text.failed', { count: failed.length, item: result.noticeItem })
          : result.verdict === 'passed'
            ? t('verdict-text.passed', { points: points(result.points), item: result.noticeItem })
            : t('verdict-text.inconclusive', {
                total: points(result.totalPoints),
                item: result.noticeItem,
              })}
      </p>
      {missing && <p className="text-muted-foreground text-xs">{missing}</p>}
      {result.note && <p className="text-muted-foreground text-xs">{result.note}</p>}
    </div>
  )
}
