// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { cn } from '#/shared/lib/utils'
import { buildConfusion, percentOf } from '../lib/quiz-run.lib'

// Types
import type { QuizConfusionTableProps } from '../types/quiz-components.types'

/**
 * "Onde você confundiu" (regras de Quiz, §7): cada lista certa numa linha,
 * a taxa de acerto e quantas vezes o aluno marcou cada lista. A diagonal é o
 * acerto; fora dela, a confusão fica em destaque.
 */
export function QuizConfusionTable({ detail, records }: QuizConfusionTableProps) {
  const { t } = useTranslation('quiz')
  const rows = buildConfusion(records, detail.lists)

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{t('result.confusion')}</h3>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {t('result.item-was')}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t('result.hit-rate')}
              </th>
              {detail.lists.map((list) => (
                <th key={list.key} scope="col" className="px-3 py-2 text-right font-medium">
                  {t('result.marked', { name: list.name.toLocaleLowerCase() })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.key} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  {row.label}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">
                  {row.total > 0 ? `${percentOf(row.correct, row.total)}%` : '–'}
                </td>
                {row.marked.map((count, index) => (
                  <td
                    key={index}
                    className={cn(
                      'px-3 py-2 text-right tabular-nums',
                      index === rowIndex && count > 0 && 'text-emerald-700 dark:text-emerald-400',
                      index !== rowIndex &&
                        count > 0 &&
                        'bg-red-500/10 font-semibold text-red-700 dark:text-red-400',
                    )}
                  >
                    {count}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
