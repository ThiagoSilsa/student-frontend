// i18n
import { useTranslation } from 'react-i18next'

// Components
import { AccuracyStatusBadge } from './accuracy-status-badge'

// Lib
import { accuracyPercent, accuracyStatus } from '../lib/performance.lib'

// Types
import type { SubjectRow } from '../lib/performance.lib'
import type { PerformanceDiscipline } from '../types/performance.types'

type SubjectsTableProps = {
  rows: readonly SubjectRow[]
  /** A disciplina aberta; nula na vista de todas. */
  discipline: PerformanceDiscipline | null
  /** Na vista de todas, abre os assuntos de uma disciplina (§4.1). */
  onOpenDiscipline: (disciplineId: string) => void
}

const TH = 'px-3 py-2 font-medium'
const TD = 'px-3 py-2 tabular-nums'

/** Os números de cada linha, a alternativa ao gráfico (regras de Desempenho, §4.2 e §4.4). */
export function SubjectsTable({ rows, discipline, onOpenDiscipline }: SubjectsTableProps) {
  const { t } = useTranslation('performance')

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <caption className="sr-only">
          {discipline
            ? t('subjects.table-caption-topics', { discipline: discipline.name })
            : t('subjects.table-caption-all')}
        </caption>
        <thead className="bg-muted/50 text-muted-foreground text-xs">
          <tr>
            <th scope="col" className={`${TH} text-left`}>
              {discipline ? t('subjects.column-name-topics') : t('subjects.column-name-all')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('subjects.column-answered')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('subjects.column-correct')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('subjects.column-accuracy')}
            </th>
            <th scope="col" className={`${TH} text-right`}>
              {t('subjects.column-questions')}
            </th>
            <th scope="col" className={`${TH} text-right`} title={t('subjects.pending-hint')}>
              {t('subjects.column-pending')}
            </th>
            <th scope="col" className={`${TH} text-left`}>
              {t('subjects.column-status')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const percent = accuracyPercent(row.correct, row.answered)
            return (
              <tr key={row.id} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  {discipline ? (
                    row.name
                  ) : (
                    <button
                      type="button"
                      className="text-primary text-left underline-offset-4 hover:underline"
                      title={t('subjects.open-topics', { discipline: row.name })}
                      onClick={() => onOpenDiscipline(row.id)}
                    >
                      {row.name}
                    </button>
                  )}
                </th>
                <td className={`${TD} text-right`}>{row.answered}</td>
                <td className={`${TD} text-right`}>{row.correct}</td>
                <td className={`${TD} text-right font-medium`}>
                  {percent === null ? t('dash') : t('percent', { value: percent })}
                </td>
                <td className={`${TD} text-right`}>{row.questions}</td>
                <td className={`${TD} text-right`}>{row.pendingErrors}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <AccuracyStatusBadge status={accuracyStatus(row)} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
