// Types
import type { EntityListLoadingProps } from '../types/entity-list.types'

// Components
import { Skeleton } from '#/shared/components'

// lib
import { cn } from '#/shared/lib/utils'

const defaultGridClassName = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

export function EntityListLoading({
  // 12 é o menor tamanho de página que a paginação oferece, e divide por 1, 2,
  // 3, 4 e 6: o esqueleto ocupa as mesmas linhas cheias que a lista carregada,
  // e a página não muda de altura nem de desenho quando os dados chegam.
  count = 12,
  gridClassName,
  itemClassName,
}: EntityListLoadingProps) {
  return (
    <div className={cn('grid gap-4', gridClassName ?? defaultGridClassName)}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} className={cn('h-28 w-full', itemClassName)} />
      ))}
    </div>
  )
}
