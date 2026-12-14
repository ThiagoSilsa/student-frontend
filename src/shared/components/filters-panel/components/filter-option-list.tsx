// Icons
import { Check } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { FilterOptionListProps } from '../types/filters-panel.types'

/**
 * As opções de um filtro em lista, com a escolhida marcada.
 *
 * Mesmo desenho da lista do filtro de atendente (botões com `aria-pressed` e o
 * visto à esquerda), para as fichas abrirem listas iguais qualquer que seja o
 * filtro.
 */
export function FilterOptionList({ options, selectedId, onSelect, label }: FilterOptionListProps) {
  return (
    <div role="group" aria-label={label} className="max-h-64 overflow-y-auto p-1">
      {options.map((option) => {
        const selected = option.id === selectedId

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.id)}
            className={cn(
              'hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm',
              selected && 'bg-accent/50 font-medium',
            )}
          >
            <Check
              aria-hidden
              className={cn('size-4 shrink-0', selected ? 'opacity-100' : 'opacity-0')}
            />
            <span className="truncate">{option.name}</span>
          </button>
        )
      })}
    </div>
  )
}
