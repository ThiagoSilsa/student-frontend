// i18n
import { useTranslation } from 'react-i18next'

// Shared components
import { FilterChip, FilterChipMenu } from '#/shared/components/filters-panel'

// Components
import { PeriodRangeCalendar } from './period-range-calendar'

// Lib
import { formatRangeDate } from '../lib/period-filter.lib'

// Constants
import { PERIOD_PRESETS } from '../types/period-filter.types'

// Types
import type { PeriodFilterChipProps, PeriodPreset } from '../types/period-filter.types'

/**
 * A ficha do período em uso, para as telas que abrem em "Tudo" (o quadro de
 * pipelines e Contatos).
 *
 * Clicar abre os atalhos ali mesmo, sem "Tudo", que é o X; o "Personalizado"
 * mantém a lista aberta e mostra o calendário embaixo. Com o intervalo
 * fechado, a ficha escreve as duas datas; antes disso, o nome do atalho.
 */
export function PeriodFilterChip({
  label,
  value,
  customPeriod,
  onChange,
  onCustomPeriodChange,
  onRemove,
}: PeriodFilterChipProps) {
  const { t, i18n } = useTranslation('periodFilter')

  const options = PERIOD_PRESETS.filter((option) => option !== 'all').map((option) => ({
    id: option,
    name: t(option),
  }))

  const { from, to } = customPeriod
  const valueLabel =
    value === 'custom' && from && to
      ? `${formatRangeDate(from, i18n.language)} → ${formatRangeDate(to, i18n.language)}`
      : t(value)

  return (
    <FilterChip label={label} onRemove={onRemove}>
      <FilterChipMenu
        label={label}
        valueLabel={valueLabel}
        options={options}
        selectedId={value}
        onSelect={(option) => onChange(option as PeriodPreset)}
        keepOpenOn={['custom']}
        footer={
          value === 'custom' ? (
            <PeriodRangeCalendar value={customPeriod} onChange={onCustomPeriodChange} />
          ) : null
        }
      />
    </FilterChip>
  )
}
