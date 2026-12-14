// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { formatPoints } from '../lib/mock-exam-result.lib'

// Types
import type { CutoffRulesProps } from '../types/mock-exams-components.types'

/**
 * O corte do edital, antes de começar (regras de Simulados, §3.1 e §6.2), com o
 * item do edital. Curso sem corte diz que o simulado mostra só a nota.
 */
export function CutoffRules({ cutoff, totalPoints }: CutoffRulesProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  if (!cutoff) return <p className="text-muted-foreground text-sm">{t('cutoff.none')}</p>

  const rules = [
    cutoff.minimumPercent !== null &&
      t('cutoff.percent', {
        percent: formatPoints(cutoff.minimumPercent, locale),
        total: formatPoints(totalPoints, locale),
      }),
    cutoff.minimumPoints !== null &&
      t('cutoff.points', {
        points: formatPoints(cutoff.minimumPoints, locale),
        total: formatPoints(totalPoints, locale),
      }),
    ...(cutoff.minimumsByArea
      ? [
          t('cutoff.by-area', {
            minimums: [...new Set(Object.values(cutoff.minimumsByArea))]
              .sort((a, b) => a - b)
              .map((value) => t('cutoff.points-count', { count: value }))
              .join(t('cutoff.or')),
          }),
        ]
      : [t('cutoff.no-zero')]),
  ].filter((rule): rule is string => typeof rule === 'string')

  return (
    <div className="flex flex-col gap-2 text-sm">
      <ul className="list-disc space-y-1 pl-5">
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <p className="text-muted-foreground text-xs">
        {t('cutoff.notice-item', { item: cutoff.noticeItem })}
        {cutoff.note ? ` · ${cutoff.note}` : ''}
      </p>
    </div>
  )
}
