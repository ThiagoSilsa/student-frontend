// React
import { Fragment } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'
import { formatPoints } from '../lib/mock-exam-result.lib'

// Types
import type { ScoreTableProps } from '../types/mock-exams-components.types'

/**
 * A nota como no edital (regras de Simulados, §6.1): disciplina, acertos, peso
 * e pontos; as seções que o edital junta ficam embaixo da linha delas.
 */
export function ScoreTable({ result }: ScoreTableProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  const points = (value: number) => formatPoints(value, locale)
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{t('result.score-title')}</caption>
        <thead className="text-muted-foreground text-left text-xs">
          <tr className="border-b">
            <th scope="col" className="py-2 pr-3 font-medium">
              {t('score.discipline')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('score.correct')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('score.weight')}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium">
              {t('score.points')}
            </th>
          </tr>
        </thead>
        <tbody>
          {result.lines.map((line) => {
            const below = line.minimum !== null && line.points < line.minimum
            return (
              <Fragment key={line.name}>
                <tr className={cn(line.parts.length === 0 && 'border-b')}>
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {line.name}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {t('score.of', { value: line.correctCount, total: line.questionCount })}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{points(line.weight)}</td>
                  <td
                    className={cn(
                      'py-2 pl-3 text-right font-medium tabular-nums',
                      below && 'text-destructive',
                    )}
                  >
                    {t('score.of', { value: points(line.points), total: points(line.maxPoints) })}
                  </td>
                </tr>
                {line.parts.map((part, index) => (
                  <tr
                    key={part.name}
                    className={cn(
                      'text-muted-foreground text-xs',
                      index === line.parts.length - 1 && 'border-b',
                    )}
                  >
                    <th scope="row" className="py-1 pr-3 pl-4 text-left font-normal">
                      {part.name}
                    </th>
                    <td className="px-3 py-1 text-right tabular-nums">
                      {t('score.of', { value: part.correctCount, total: part.questionCount })}
                    </td>
                    <td />
                    <td />
                  </tr>
                ))}
              </Fragment>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="font-semibold">
            <th scope="row" className="py-2 pr-3 text-left">
              {t('score.total')}
            </th>
            <td className="px-3 py-2 text-right tabular-nums">
              {t('score.of', { value: result.correctCount, total: result.questionCount })}
            </td>
            <td />
            <td className="py-2 pl-3 text-right tabular-nums">
              {t('score.of', { value: points(result.points), total: points(result.maxPoints) })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
