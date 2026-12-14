// React
import { useState } from 'react'

// Shared components
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'

// Components
import { FilterChipButton } from './filter-chip-button'
import { FilterOptionList } from './filter-option-list'

// Types
import type { FilterChipMenuProps } from '../types/filters-panel.types'

/**
 * A troca de valor de uma ficha: o botão "Rótulo: valor" e a lista que ele abre.
 *
 * Escolher fecha a lista, exceto nas opções de `keepOpenOn`, que ainda pedem
 * alguma coisa embaixo dela — o "Personalizado" do período espera o intervalo no
 * calendário.
 */
export function FilterChipMenu({
  label,
  valueLabel,
  options,
  selectedId,
  onSelect,
  keepOpenOn,
  footer,
}: FilterChipMenuProps) {
  const [open, setOpen] = useState(false)

  const select = (id: string) => {
    onSelect(id)
    if (!keepOpenOn?.includes(id)) setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FilterChipButton label={label} value={valueLabel} />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto min-w-56 p-0">
        <FilterOptionList
          options={options}
          selectedId={selectedId}
          onSelect={select}
          label={label}
        />
        {footer && <div className="border-t">{footer}</div>}
      </PopoverContent>
    </Popover>
  )
}
