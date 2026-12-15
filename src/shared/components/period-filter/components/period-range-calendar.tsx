// i18n
import { useTranslation } from 'react-i18next'

// External libraries
import { enUS, ptBR } from 'react-day-picker/locale'

// Shared components
import { Calendar } from '#/shared/components/ui/calendar'

// Types
import type { PeriodRangeCalendarProps } from '../types/period-filter.types'

/**
 * O calendário de dois meses do período personalizado.
 *
 * Mora fora do `PeriodFilter` porque a ficha do período, no painel de filtros,
 * abre o mesmo calendário embaixo da lista de atalhos — e os limites (o teto em
 * hoje, o piso de `bounds`) têm de ser os mesmos nos dois lugares.
 */
export function PeriodRangeCalendar({ value, onChange, bounds }: PeriodRangeCalendarProps) {
  // Os meses e os dias da semana no idioma da tela.
  const { i18n } = useTranslation()
  const locale = i18n.language.startsWith('en') ? enUS : ptBR
  const today = new Date()
  const last = bounds?.to && bounds.to < today ? bounds.to : today
  const first = bounds?.from

  return (
    <Calendar
      mode="range"
      locale={locale}
      numberOfMonths={2}
      selected={value ?? undefined}
      onSelect={onChange}
      defaultMonth={value?.from ?? last}
      startMonth={first}
      endMonth={last}
      disabled={first ? { before: first, after: last } : { after: last }}
    />
  )
}
