// Constants
import { TEXT_LINE_SKELETON_SIZES } from '../constants/text-line-skeleton.constants'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { TextLineSkeletonProps } from '../types/text-line-skeleton.types'

// Shared components
import { Skeleton } from '#/shared/components/ui/skeleton'

/**
 * Uma linha de texto em esqueleto: a caixa tem a altura da linha que o texto
 * vai ocupar, e a barra fica no meio dela. Serve para trocar um texto que
 * ainda não chegou sem que a tela cresça quando ele entra.
 */
export function TextLineSkeleton({
  size = 'sm',
  className,
  align = 'start',
}: TextLineSkeletonProps) {
  const { line, bar } = TEXT_LINE_SKELETON_SIZES[size]

  return (
    <div className={cn('flex items-center', line, align === 'end' && 'justify-end')}>
      <Skeleton className={cn(bar, className)} />
    </div>
  )
}
