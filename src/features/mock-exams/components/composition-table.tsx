// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'
import { formatPoints } from '../lib/mock-exam-result.lib'

// Types
import type { CompositionTableProps } from '../types/mock-exams-components.types'

/**
 * A composição (regras de Simulados, §3.1): cada seção do edital, com quantas
 * questões tem no simulado, quantas a prova tem e o peso.
 */
export function CompositionTable({ composition }: CompositionTableProps) {
  const { t, i18n } = useTranslation('mockExams')
  const locale = languageTag(i18n.language)
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{t('detail.composition')}</caption>
        <thead className="text-muted-foreground text-left text-xs">
          <tr className="border-b">
            <th scope="col" className="py-2 pr-3 font-medium">
              {t('composition.section')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('composition.here')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('composition.exam')}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium">
              {t('composition.weight')}
            </th>
          </tr>
        </thead>
        <tbody>
          {composition.map((line) => (
            <tr key={line.sectionId} className="border-b last:border-0">
              <th scope="row" className="py-2 pr-3 text-left font-normal">
                {line.name}
                {line.group && (
                  <span className="text-muted-foreground block text-xs">{line.group}</span>
                )}
              </th>
              <td
                className={cn(
                  'px-3 py-2 text-right tabular-nums',
                  line.questionCount < line.examQuestions && 'text-amber-600 dark:text-amber-400',
                )}
              >
                {line.questionCount}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{line.examQuestions}</td>
              <td className="py-2 pl-3 text-right tabular-nums">
                {formatPoints(line.weight, locale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
