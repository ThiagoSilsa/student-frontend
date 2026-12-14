// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { X } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { FilterChipProps } from '../types/filters-panel.types'

/**
 * A ficha de um filtro em uso, logo abaixo da barra.
 *
 * Ler as fichas diz o recorte inteiro sem abrir o painel; clicar numa troca o
 * valor ali mesmo, e o X tira o filtro. Quem troca o valor chega em `children`
 * (ver `FilterChipProps`); sem ele, a ficha é só o rótulo e o X. Sem `onRemove`,
 * a ficha está em repouso: informa um recorte padrão, sem X e em tom neutro.
 */
export function FilterChip({ label, onRemove, children }: FilterChipProps) {
  const { t } = useTranslation('filtersPanel')

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'flex h-7 max-w-full min-w-0 items-center rounded-full border text-xs',
        // Em repouso (sem X), a ficha só informa: fica neutra, sem a cor de
        // filtro em uso.
        onRemove
          ? 'border-primary/30 bg-primary/5 dark:bg-primary/15'
          : 'border-border bg-muted/40',
      )}
    >
      {children ?? <span className="text-foreground pl-2.5 font-medium">{label}</span>}

      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t('remove', { label })}
          className="text-muted-foreground hover:bg-primary/15 hover:text-foreground mr-1 ml-0.5 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      ) : (
        <span aria-hidden className="w-2.5 shrink-0" />
      )}
    </div>
  )
}
