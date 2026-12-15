// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import {
  FilterChip,
  FilterChipButton,
  FilterChips,
  FilterField,
  FiltersPanel,
  FiltersPanelGroup,
} from '#/shared/components/filters-panel'
import { MultiSelect } from '#/shared/components/multi-select'

// Lib
import { listActiveQuestionFilters } from '../lib/question-filters.lib'
import { buildFilterSelectOptions, filterValuesLabel } from '../lib/question-filter-options.lib'

// Types
import type { QuestionsFilterBarProps } from '../types/questions-components.types'
import type { QuestionFilterKey } from '../types/questions.types'

/** O rótulo de cada filtro. */
const FILTER_LABEL: Record<QuestionFilterKey, string> = {
  disciplineIds: 'filters.discipline',
  topicIds: 'filters.topic',
  subtopicIds: 'filters.subtopic',
  origins: 'filters.origin',
  boards: 'filters.board',
  years: 'filters.year',
  difficulties: 'filters.difficulty',
  formats: 'filters.format',
  statuses: 'filters.status',
}

/** O "todos" de cada filtro, no gênero do nome. */
const ALL_LABEL: Record<QuestionFilterKey, string> = {
  disciplineIds: 'filters.all-feminine',
  topicIds: 'filters.all-masculine',
  subtopicIds: 'filters.all-masculine',
  origins: 'filters.all-feminine',
  boards: 'filters.all-feminine',
  years: 'filters.all-masculine',
  difficulties: 'filters.all-feminine',
  formats: 'filters.all-masculine',
  statuses: 'filters.all-feminine',
}

/** Os grupos do painel e os filtros de cada um (regras de Questões, §3.1). */
const GROUPS: { title: string; keys: QuestionFilterKey[] }[] = [
  { title: 'filters.group-content', keys: ['disciplineIds', 'topicIds', 'subtopicIds'] },
  { title: 'filters.group-exam', keys: ['origins', 'boards', 'years', 'difficulties', 'formats'] },
  { title: 'filters.group-progress', keys: ['statuses'] },
]

/**
 * A barra de Questões: o botão "Filtros" com o painel e, embaixo, as fichas
 * dos filtros em uso (regras de Questões, §3 e §3.12). Cada filtro do painel
 * aceita vários valores; a ficha diz os nomes escolhidos e, clicada, abre o
 * painel, onde está a lista com busca e etiquetas. O número do botão e as
 * fichas saem da mesma lista (`listActiveQuestionFilters`). O topo do painel
 * diz quantas questões o recorte traz, e fica sem número enquanto a lista não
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
  const [panelOpen, setPanelOpen] = useState(false)
  const active = listActiveQuestionFilters(filters)
  const selectOptions = options ? buildFilterSelectOptions(options, filters, t) : null

  /** O seletor de um filtro dentro do painel. */
  const field = (key: QuestionFilterKey) => {
    const needsTopic = key === 'subtopicIds' && !filters.topicIds?.length
    const values = filters[key] ?? []
    const label = t(FILTER_LABEL[key])
    return (
      <FilterField key={key} label={label}>
        <MultiSelect
          // O rótulo do campo não está ligado ao gatilho: o nome diz o filtro e os valores.
          aria-label={`${label}: ${
            values.length > 0 ? filterValuesLabel(key, values, options, t) : t(ALL_LABEL[key])
          }`}
          // Vazio é "Todos": nada se escolhe sozinho, nem a opção única (§3.12).
          optional
          options={(selectOptions?.[key] ?? []).map((option) => ({
            id: option.id,
            label: option.name,
            // §3.14: 0 com os outros filtros, esmaecida e escolhível.
            muted: option.muted,
          }))}
          value={values}
          onChange={(next) => onChange(key, next)}
          placeholder={needsTopic ? t('filters.subtopic-needs-topic') : t(ALL_LABEL[key])}
          searchPlaceholder={t('filters.search')}
          emptyLabel={t('filters.empty')}
          unavailableLabel={t('filters.unavailable')}
          disabled={!selectOptions || needsTopic}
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
          open={panelOpen}
          onOpenChange={setPanelOpen}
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
            const label = t(FILTER_LABEL[key])
            return (
              <FilterChip key={key} label={label} onRemove={() => onChange(key, [])}>
                <FilterChipButton
                  label={label}
                  value={filterValuesLabel(key, filters[key] ?? [], options, t)}
                  onClick={() => setPanelOpen(true)}
                />
              </FilterChip>
            )
          })}
        </FilterChips>
      )}
    </div>
  )
}
