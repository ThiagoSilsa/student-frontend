// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CalendarDays, CalendarRange } from 'lucide-react'

// Shared components
import { Button } from '#/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/shared/components/ui/select'

// Components
import { PeriodRangeCalendar } from './period-range-calendar'

// Lib
import { formatRangeDate } from '../lib/period-filter.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { PeriodFilterProps, PeriodOption } from '../types/period-filter.types'

/**
 * Controle de período: atalhos num seletor, e o calendário só quando a escolha é
 * personalizada.
 *
 * Mora em `shared/` porque a mesma pergunta é feita em várias telas, e o
 * significado de "3 meses" precisa ser o mesmo em todas. Antes de mudar um
 * padrão daqui, procure quem o usa (`<PeriodFilter`): são várias telas e o modal
 * de Auditoria. O teto de janela volta com a migração das telas que ainda têm o
 * seu próprio controle (ver `docs/period-filter.md`).
 *
 * Renderiza os controles soltos, sem fileira própria: quem monta a barra é a
 * tela, que decide o que fica ao lado do quê. Com `fullWidth`, os dois ocupam a
 * largura de quem os recebe, como o campo do painel de filtros. Com
 * `selectPosition="popper"`, a lista de atalhos abre abaixo do seletor.
 */
export function PeriodFilter<TOption extends PeriodOption>({
  options,
  value,
  onChange,
  customPeriod,
  onCustomPeriodChange,
  bounds,
  fullWidth = false,
  selectPosition = 'item-aligned',
}: PeriodFilterProps<TOption>) {
  const { t, i18n } = useTranslation('periodFilter')

  return (
    <>
      <Select value={value} onValueChange={(next) => onChange(next as TOption)}>
        <SelectTrigger className={cn('h-9', fullWidth ? 'w-full' : 'w-55')} aria-label={t('label')}>
          <CalendarDays aria-hidden className="text-muted-foreground mr-2 size-4 shrink-0" />
          <span className="flex-1 text-left">
            <SelectValue placeholder={t('label')} />
          </span>
        </SelectTrigger>

        <SelectContent position={selectPosition}>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {t(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value === 'custom' ? (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn('h-9 justify-start text-left font-normal', fullWidth && 'w-full')}
            >
              {/* Ícone de intervalo, distinto do seletor ao lado: um escolhe o
                  atalho, o outro desenha a faixa. */}
              <CalendarRange aria-hidden className="text-muted-foreground mr-2 size-4 shrink-0" />
              {customPeriod?.from && customPeriod.to ? (
                <span className="text-sm">
                  {formatRangeDate(customPeriod.from, i18n.language)} →{' '}
                  {formatRangeDate(customPeriod.to, i18n.language)}
                </span>
              ) : (
                <span className="text-muted-foreground text-sm">{t('customPlaceholder')}</span>
              )}
            </Button>
          </PopoverTrigger>

          <PopoverContent className="w-auto p-0" align="start">
            <PeriodRangeCalendar
              value={customPeriod}
              onChange={onCustomPeriodChange}
              bounds={bounds}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </>
  )
}
