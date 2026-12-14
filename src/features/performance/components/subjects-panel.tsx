// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChartNoAxesColumn } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { SelectFilter } from '#/shared/components/select-filter'
import { AccuracyBarChart } from './accuracy-bar-chart'
import { SubjectsTable } from './subjects-table'

// Lib
import { subjectRows } from '../lib/performance.lib'

// Types
import type { PerformanceDiscipline } from '../types/performance.types'

type SubjectsPanelProps = {
  disciplines: readonly PerformanceDiscipline[]
  disciplineId: string | undefined
  onDisciplineChange: (disciplineId: string | undefined) => void
}

/**
 * Por disciplina e assunto (regras de Desempenho, §4): o seletor de
 * disciplina, o gráfico da taxa e a tabela.
 */
export function SubjectsPanel({
  disciplines,
  disciplineId,
  onDisciplineChange,
}: SubjectsPanelProps) {
  const { t } = useTranslation('performance')
  const { discipline, rows } = subjectRows(disciplines, disciplineId)

  return (
    <SectionCard
      icon={ChartNoAxesColumn}
      title={
        discipline
          ? t('subjects.chart-title-topics', { discipline: discipline.name })
          : t('subjects.chart-title-all')
      }
      wrapAction
      action={
        <SelectFilter
          className="w-64"
          value={discipline?.id ?? 'all'}
          onValueChange={onDisciplineChange}
          options={disciplines.map((item) => ({ id: item.id, name: item.name }))}
          allLabel={t('subjects.all')}
          ariaLabel={t('subjects.discipline')}
          lockSingleOption={false}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <AccuracyBarChart rows={rows} />
        <SubjectsTable rows={rows} discipline={discipline} onOpenDiscipline={onDisciplineChange} />
      </div>
    </SectionCard>
  )
}
