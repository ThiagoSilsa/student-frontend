// Icons
import { TiArrowSortedDown, TiArrowSortedUp, TiArrowUnsorted } from 'react-icons/ti'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { SortState } from '../types/sortable-header.types'

/** Tamanho das setas, alinhado ao restante das tabelas do CRM. */
const ICON_SIZE = 15

type SortIndicatorProps = {
  /** Direção ativa; `null` mostra a seta neutra. */
  direction: SortState
  className?: string
}

/**
 * Seta indicadora de ordenação.
 *
 * Vive fora do {@link SortableHeader} porque nem todo controle ordenável é uma
 * célula de tabela — a lista de consumo da página de Custos ordena por um botão
 * no cabeçalho da seção, e precisa da mesma seta para se ler como a mesma
 * interação.
 *
 * @example
 * ```tsx
 * <SortIndicator direction={sort} />
 * ```
 */
export function SortIndicator({ direction, className }: SortIndicatorProps) {
  if (direction === 'asc') {
    return <TiArrowSortedUp size={ICON_SIZE} className={className} />
  }

  if (direction === 'desc') {
    return <TiArrowSortedDown size={ICON_SIZE} className={className} />
  }

  return <TiArrowUnsorted size={ICON_SIZE} className={cn('opacity-50', className)} />
}
