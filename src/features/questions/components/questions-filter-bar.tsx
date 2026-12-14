// i18n
import { useTranslation } from 'react-i18next'

// Components
import {
  FilterChip,
  FilterChipMenu,
  FilterChips,
  FilterField,
  FiltersPanel,
  FiltersPanelGroup,
} from '#/shared/components/filters-panel'
import { SelectFilter } from '#/shared/components/select-filter'

// Lib
import { listActiveQuestionFilters } from '../lib/question-filters.lib'
import { buildFilterSelectOptions, filterValueName } from '../lib/question-filter-options.lib'

// Types
import type { QuestionsFilterBarProps } from '../types/questions-components.types'
import type { QuestionFilterKey } from '../types/questions.types'

/** O rótulo de cada filtro. */
const FILTER_LABEL: Record<QuestionFilterKey, string> = {
  disciplineId: 'filters.discipline',
  topicId: 'filters.topic',
  subtopicId: 'filters.subtopic',
  origin: 'filters.origin',
  board: 'filters.board',
  year: 'filters.year',
  difficulty: 'filters.difficulty',
  format: 'filters.format',
  status: 'filters.status',
}

/** O "todos" de cada filtro, no gênero do nome. */
const ALL_LABEL: Record<QuestionFilterKey, string> = {
  disciplineId: 'filters.all-feminine',
  topicId: 'filters.all-masculine',
  subtopicId: 'filters.all-masculine',
  origin: 'filters.all-feminine',
  board: 'filters.all-feminine',
  year: 'filters.all-masculine',
  difficulty: 'filters.all-feminine',
  format: 'filters.all-masculine',
  status: 'filters.all-feminine',
}

/** Os grupos do painel e os filtros de cada um (regras de Questões, §3.1). */
const GROUPS: { title: string; keys: QuestionFilterKey[] }[] = [
  { title: 'filters.group-content', keys: ['disciplineId', 'topicId', 'subtopicId'] },
  { title: 'filters.group-exam', keys: ['origin', 'board', 'year', 'difficulty', 'format'] },
  { title: 'filters.group-progress', keys: ['status'] },
]

/**
 * A barra de Questões: o botão "Filtros" com o painel e, embaixo, as fichas
 * dos filtros em uso (regras de Questões, §3). O número do botão e as fichas
 * saem da mesma lista (`listActiveQuestionFilters`). O topo do painel diz
 * quantas questões o recorte traz, e fica sem número enquanto a lista não
 * respondeu.
 */
export function QuestionsFilterBar({
  filters,
  options,
  total,
  onChange,
  onClear,
  action,
}: QuestionsFilterBarProps) {
  const { t } = useTranslation('questions')
  const active = listActiveQuestionFilters(filters)
  const selectOptions = options ? buildFilterSelectOptions(options, filters, t) : null

  /** O seletor de um filtro dentro do painel. */
  const field = (key: QuestionFilterKey) => {
    const needsTopic = key === 'subtopicId' && !filters.topicId
    return (
      <FilterField key={key} label={t(FILTER_LABEL[key])}>
        <SelectFilter
          className="h-9 w-full"
          ariaLabel={t(FILTER_LABEL[key])}
          value={filters[key] ?? ''}
          options={selectOptions?.[key] ?? []}
          allLabel={t(ALL_LABEL[key])}
          placeholder={needsTopic ? t('filters.subtopic-needs-topic') : t(ALL_LABEL[key])}
          lockSingleOption={false}
          disabled={!selectOptions || needsTopic}
          onValueChange={(value) => onChange(key, value)}
        />
      </FilterField>
    )
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <FiltersPanel
          activeCount={active.length}
          summary={total === undefined ? undefined : t('filters.summary', { count: total })}
          onClear={onClear}
          columns={2}
          wide
        >
          {GROUPS.map((group) => (
            <FiltersPanelGroup key={group.title} title={t(group.title)}>
              {group.keys.map(field)}
            </FiltersPanelGroup>
          ))}
        </FiltersPanel>
        {action && <div className="ml-auto">{action}</div>}
      </div>

      {active.length > 0 && (
        <FilterChips onClear={onClear}>
          {active.map((key) => {
            const value = filters[key] ?? ''
            const label = t(FILTER_LABEL[key])
            return (
              <FilterChip key={key} label={label} onRemove={() => onChange(key, undefined)}>
                <FilterChipMenu
                  label={label}
                  valueLabel={filterValueName(key, value, options, t)}
                  options={selectOptions?.[key] ?? []}
                  selectedId={value}
                  onSelect={(id) => onChange(key, id)}
                />
              </FilterChip>
            )
          })}
        </FilterChips>
      )}
    </div>
  )
}
