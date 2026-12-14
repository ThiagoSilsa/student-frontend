// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { FunnelX } from 'lucide-react'

// Shared components
import { Button } from '#/shared/components/ui/button'

// Types
import type { FilterChipsProps } from '../types/filters-panel.types'

/**
 * A linha de fichas dos filtros em uso, terminada no "Limpar filtros".
 *
 * Quem decide se a linha aparece é a tela, pelo número de filtros em uso: sem
 * nenhum, ela não deve ocupar espaço.
 */
export function FilterChips({ onClear, showClear = true, children }: FilterChipsProps) {
  const { t } = useTranslation('filtersPanel')

  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}

      {showClear && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-muted-foreground h-7 gap-1.5 px-2 text-xs"
        >
          <FunnelX aria-hidden className="size-3.5" />
          {t('clear-filters')}
        </Button>
      )}
    </div>
  )
}
