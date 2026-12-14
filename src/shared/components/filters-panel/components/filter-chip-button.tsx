// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronDown } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { FilterChipButtonProps } from '../types/filters-panel.types'

/**
 * A parte clicável da ficha: "Rótulo: valor" e a seta que diz que o valor troca
 * ali mesmo.
 *
 * É um botão solto, e não parte da `FilterChip`, para servir de gatilho a
 * qualquer lista — a `FilterChipMenu` e a do filtro de atendente, que tem busca
 * própria. Repassa as props e o `ref` que o `PopoverTrigger` injeta.
 */
export function FilterChipButton({ label, value, className, ...props }: FilterChipButtonProps) {
  const { t } = useTranslation('filtersPanel')

  return (
    <button
      type="button"
      aria-label={`${t('edit', { label })}: ${value}`}
      className={cn(
        'hover:bg-primary/10 flex h-full min-w-0 cursor-pointer items-center gap-1 rounded-l-full pr-1 pl-2.5',
        className,
      )}
      {...props}
    >
      <span className="text-muted-foreground shrink-0">{label}:</span>
      <span className="text-foreground truncate font-medium">{value}</span>
      <ChevronDown aria-hidden className="size-3.5 shrink-0 opacity-60" />
    </button>
  )
}
