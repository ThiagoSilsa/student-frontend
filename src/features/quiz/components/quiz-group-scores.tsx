// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { buildGroupScores, percentOf } from '../lib/quiz-run.lib'

// Types
import type { QuizGroupScoresProps } from '../types/quiz-components.types'

/** O acerto de cada grupo da rodada, no quiz de escolher (regras de Quiz, §7). */
export function QuizGroupScores({ detail, records }: QuizGroupScoresProps) {
  const { t } = useTranslation('quiz')
  const groupOf = new Map(detail.items.map((item) => [item.id, item.group]))
  const scores = buildGroupScores(
    records,
    groupOf,
    detail.breakdown.map((line) => line.key),
  )

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{t('result.groups')}</h3>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {t('result.group')}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t('result.answered')}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t('result.hit-rate')}
              </th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score) => (
              <tr key={score.group} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  {score.group}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">{score.total}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {percentOf(score.correct, score.total)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
