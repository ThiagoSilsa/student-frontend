// React
import { Fragment, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'

// Types
import type { SummaryTableProps } from '../types/learn-components.types'

/**
 * Uma seção em tabela (regras de Aprendizado, §3.2): cada linha termina com
 * o artigo, que abre o trecho da lei numa linha logo abaixo (§3.3).
 */
export function SummaryTable({ columns, rows }: SummaryTableProps) {
  const { t } = useTranslation('learn')
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set())

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            {columns.map((column, index) => (
              <th key={index} className="px-3 py-2 text-left font-medium">
                {column}
              </th>
            ))}
            <th className="px-3 py-2 text-right font-medium">{t('summary.column-article')}</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, index) => (
            <Fragment key={index}>
              <tr className="align-top">
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-3 py-2">
                    <RichText as="inline" text={cell} />
                  </td>
                ))}
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  {row.article && row.excerpts.length > 0 ? (
                    <button
                      type="button"
                      aria-expanded={open.has(index)}
                      aria-label={t(open.has(index) ? 'point.hide-excerpt' : 'point.show-excerpt', {
                        article: row.article,
                      })}
                      onClick={() => toggle(index)}
                      className="text-primary rounded px-1 text-xs font-medium underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {row.article}
                    </button>
                  ) : (
                    <span className="text-muted-foreground text-xs">{row.article}</span>
                  )}
                </td>
              </tr>
              {open.has(index) && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-3 py-2">
                    {row.excerpts.map((excerpt, excerptIndex) => (
                      <blockquote
                        key={excerptIndex}
                        className="border-primary/40 bg-muted/40 border-l-2 px-3 py-2"
                      >
                        <RichText text={excerpt} />
                      </blockquote>
                    ))}
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
