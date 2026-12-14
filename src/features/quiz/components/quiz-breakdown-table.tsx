// i18n
import { useTranslation } from 'react-i18next'

// Types
import type { QuizOverviewProps } from '../types/quiz-components.types'

/**
 * O domínio por lista (classificar) ou por grupo (escolher), com "praticar só
 * este grupo" no escolher (regras de Quiz, §4.3).
 */
export function QuizBreakdownTable({ detail, onStart }: QuizOverviewProps) {
  const { t } = useTranslation('quiz')
  const isChoice = detail.kind === 'choice'

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">
        {t(isChoice ? 'overview.breakdown-choice' : 'overview.breakdown-classify')}
      </h3>
      {isChoice && <p className="text-muted-foreground text-xs">{t('overview.practice-hint')}</p>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {t(isChoice ? 'overview.column-group' : 'overview.column-list')}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t('overview.column-items')}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t('overview.column-mastered')}
              </th>
            </tr>
          </thead>
          <tbody>
            {detail.breakdown.map((line) => (
              <tr key={line.key} className="border-t">
                <td className="px-3 py-2">
                  {isChoice ? (
                    <button
                      type="button"
                      className="text-primary text-left underline-offset-4 hover:underline"
                      title={t('overview.practice-group', { group: line.label })}
                      onClick={() => onStart({ kind: 'group', group: line.key })}
                    >
                      {line.label}
                    </button>
                  ) : (
                    line.label
                  )}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{line.itemCount}</td>
                <td className="px-3 py-2 text-right tabular-nums">{line.mastered}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
