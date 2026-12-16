// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronDown } from 'lucide-react'

// Components
import { AccuracyStatusBadge } from './accuracy-status-badge'
import { ClassPercentileCell } from './class-percentile-cell'
import { SubjectActions } from './subject-actions'

// Constants
import { SUBJECTS_TABLE_WRAP_WHEN_NARROW } from '../constants/performance.constants'

// Lib
import { accuracyPercent, accuracyStatus } from '../lib/performance.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { SubjectRowProps } from '../types/performance-components.types'

const TD = 'px-2 py-2 tabular-nums'

/**
 * Uma linha da tabela por disciplina e assunto (regras de Desempenho, §4.2,
 * §4.8 a §4.10). Na disciplina, o nome é o botão que abre e fecha os assuntos
 * (`aria-expanded`; clique, `Enter` ou espaço); o assunto vem recuado.
 */
export function SubjectRow({ row, level, disclosure, id, hasClass }: SubjectRowProps) {
  const { t } = useTranslation('performance')
  const percent = accuracyPercent(row.correct, row.answered)
  const isTopic = level === 'topic'

  return (
    <tr id={id} className={cn('border-t', isTopic ? 'bg-muted/20' : 'bg-card')}>
      <th scope="row" className="min-w-40 px-2 py-2 text-left font-normal">
        {disclosure ? (
          <button
            type="button"
            aria-expanded={disclosure.open}
            aria-controls={disclosure.controls}
            title={t('subjects.toggle-label', { discipline: row.name })}
            onClick={disclosure.onToggle}
            className="hover:text-primary focus-visible:ring-ring flex items-start gap-1.5 rounded text-left font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
                !disclosure.open && '-rotate-90',
              )}
            />
            {row.name}
          </button>
        ) : (
          <span className={cn('block', isTopic && 'pl-6')}>{row.name}</span>
        )}
      </th>
      <td className={`${TD} text-right`}>{row.answered}</td>
      <td className={`${TD} text-right`}>{row.correct}</td>
      <td className={`${TD} text-right font-medium`}>
        {percent === null ? t('dash') : t('percent', { value: percent })}
      </td>
      <td className={`${TD} text-right`}>{row.questions}</td>
      <td className={`${TD} text-right`}>{row.pendingErrors}</td>
      <td className={`px-2 py-2 ${SUBJECTS_TABLE_WRAP_WHEN_NARROW}`}>
        <AccuracyStatusBadge status={accuracyStatus(row)} />
      </td>
      <td className={`${TD} ${SUBJECTS_TABLE_WRAP_WHEN_NARROW}`}>
        <ClassPercentileCell row={row} hasClass={hasClass} />
      </td>
      <td className="px-2 py-2">
        <SubjectActions row={row} level={level} />
      </td>
    </tr>
  )
}
