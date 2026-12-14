// Libs
import { cn } from '#/shared/lib/utils'

// Types
import type { IconLabelProps } from '#/shared/types/icon-label.types'

/**
 * Um ícone num círculo, com o título e uma linha de baixo ao lado. É o desenho
 * das escolhas de um menu, como o seletor de número do Inbox e as ações da
 * ficha do lead. Quando usar `wrap` está em `src/shared/docs/components.md`.
 */
export function IconLabel({ icon, title, description, wrap = false, className }: IconLabelProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <span
        aria-hidden
        className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5"
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className={cn('text-[13px] font-semibold', wrap ? 'whitespace-normal' : 'truncate')}>
          {title}
        </span>
        {description && (
          <span
            className={cn(
              'text-muted-foreground text-[11px]',
              wrap ? 'leading-snug whitespace-normal' : 'truncate',
            )}
          >
            {description}
          </span>
        )}
      </span>
    </span>
  )
}
