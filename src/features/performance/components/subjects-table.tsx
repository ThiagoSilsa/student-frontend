// React
import { useId, useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { SortableHeader } from '#/shared/components/sortable-header'
import { OutOfSyllabusRow } from './out-of-syllabus-row'
import { SubjectRow } from './subject-row'

// Lib
import { nextSubjectSort, sortDisciplines } from '../lib/subject-sort.lib'

// Types
import type { SubjectsTableProps } from '../types/performance-components.types'
import type { PerformanceDiscipline, SubjectSortKey } from '../types/performance.types'

const TH = 'px-2 py-2 font-medium'

/**
 * Os números de cada disciplina, que se expande nos assuntos (regras de
 * Desempenho, §4.2, §4.8 a §4.10). Cada disciplina é um `<tbody>`: a linha
 * dela e, aberta, as linhas dos assuntos. A tabela é a alternativa aos
 * gráficos (§4.4). Os títulos ordenam a tabela, as disciplinas e os assuntos
 * dentro delas (§4.11), no ciclo das tabelas do produto (`SortableHeader`).
 * Com curso, o grupo "Fora do edital" fica no fim, com as disciplinas dele
 * ordenadas entre si (§4.18).
 */
export function SubjectsTable({
  disciplines,
  outOfSyllabus,
  openIds,
  onToggle,
  sort,
  onSortChange,
  hasClass,
}: SubjectsTableProps) {
  const { t } = useTranslation('performance')
  const baseId = useId()
  const sorted = useMemo(() => sortDisciplines(disciplines, sort), [disciplines, sort])
  const sortedOutside = useMemo(
    () => (outOfSyllabus ? sortDisciplines(outOfSyllabus.disciplines, sort) : []),
    [outOfSyllabus, sort],
  )
  /** As props de um título que ordena. */
  const sortable = (key: SubjectSortKey) => ({
    direction: sort?.key === key ? sort.direction : null,
    onSort: () => onSortChange(nextSubjectSort(sort, key)),
  })

  /** A disciplina, num `<tbody>`, com os assuntos quando aberta (§4.8). */
  const renderDiscipline = (discipline: PerformanceDiscipline) => {
    const open = openIds.includes(discipline.id)
    const topicRowId = (topicId: string) => `${baseId}-${discipline.id}-${topicId}`
    return (
      <tbody key={discipline.id}>
        <SubjectRow
          row={discipline}
          level="discipline"
          hasClass={hasClass}
          disclosure={{
            open,
            // Aberta, aponta as linhas dos assuntos, que só existem abertas.
            controls:
              open && discipline.topics.length > 0
                ? discipline.topics.map((topic) => topicRowId(topic.id)).join(' ')
                : undefined,
            onToggle: () => onToggle(discipline.id),
          }}
        />
        {open &&
          discipline.topics.map((topic) => (
            <SubjectRow
              key={topic.id}
              id={topicRowId(topic.id)}
              row={topic}
              level="topic"
              hasClass={hasClass}
            />
          ))}
      </tbody>
    )
  }

  /*
    `relative` faz da caixa que rola o bloco de contenção dos textos só para
    leitor de tela (`sr-only`, absolutos) das células. Sem ele, eles se
    posicionavam pela página e escapavam da rolagem: a 390 px, a página inteira
    rolava de lado. `@container` deixa a situação e a turma quebrarem a linha
    só quando a caixa é estreita (§4.22).
  */
  return (
    <div className="@container relative overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <caption className="sr-only">{t('subjects.table-caption')}</caption>
        <thead className="bg-muted/50 text-muted-foreground text-xs">
          <tr>
            <SortableHeader {...sortable('name')} className={`${TH} text-left`}>
              {t('subjects.column-name')}
            </SortableHeader>
            <SortableHeader {...sortable('answered')} align="right" className={`${TH} text-right`}>
              {t('subjects.column-answered')}
            </SortableHeader>
            <SortableHeader {...sortable('correct')} align="right" className={`${TH} text-right`}>
              {t('subjects.column-correct')}
            </SortableHeader>
            <SortableHeader {...sortable('accuracy')} align="right" className={`${TH} text-right`}>
              {t('subjects.column-accuracy')}
            </SortableHeader>
            <SortableHeader {...sortable('questions')} align="right" className={`${TH} text-right`}>
              {t('subjects.column-questions')}
            </SortableHeader>
            <SortableHeader {...sortable('pending')} align="right" className={`${TH} text-right`}>
              <span title={t('subjects.pending-hint')}>{t('subjects.column-pending')}</span>
            </SortableHeader>
            <SortableHeader {...sortable('status')} className={`${TH} text-left`}>
              {t('subjects.column-status')}
            </SortableHeader>
            <SortableHeader {...sortable('class')} className={`${TH} text-left`}>
              <span title={t('subjects.column-class-hint')}>{t('subjects.column-class')}</span>
            </SortableHeader>
            <th scope="col" className={`${TH} text-right`}>
              {t('subjects.column-actions')}
            </th>
          </tr>
        </thead>
        {sorted.map(renderDiscipline)}
        {outOfSyllabus && (
          <tbody>
            <OutOfSyllabusRow group={outOfSyllabus} />
          </tbody>
        )}
        {sortedOutside.map(renderDiscipline)}
      </table>
    </div>
  )
}
