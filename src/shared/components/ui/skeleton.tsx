import { Slot } from '@radix-ui/react-slot'

import { cn } from '#/shared/lib/utils.ts'

/**
 * Bloco cinza que pulsa no lugar do conteúdo que ainda não chegou.
 *
 * Por padrão é um `div`. Com `asChild`, as classes vão para o elemento filho:
 * dentro de um título ou de um parágrafo, onde `div` seria HTML inválido, o
 * filho é um `span`.
 */
function Skeleton({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<'div'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'div'

  return (
    <Comp
      data-slot="skeleton"
      className={cn('bg-accent animate-pulse rounded-md', className)}
      {...props}
    />
  )
}

export { Skeleton }
