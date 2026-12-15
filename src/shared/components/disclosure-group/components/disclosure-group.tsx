// React
import { useId } from 'react'

// Icons
import { ChevronDown } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { DisclosureGroupProps } from '../types/disclosure-group.types'

/**
 * Um grupo de uma lista (a disciplina, com os assuntos dentro) que abre e
 * fecha pelo cabeçalho, com o estado de fora: as disciplinas fechadas do
 * Aprendizado (D33) e do baralho de Flashcards (D45).
 *
 * O botão fica dentro do título, leva `aria-expanded` e, aberto,
 * `aria-controls`; abre com clique, `Enter` ou espaço. O resumo (`meta`)
 * aparece também com o grupo fechado, e o conteúdo só monta aberto.
 */
export function DisclosureGroup({
  title,
  meta,
  open,
  onToggle,
  headingLevel = 2,
  children,
  className,
}: DisclosureGroupProps) {
  // A mesma lista pode aparecer duas vezes na página (celular e tela larga).
  const contentId = useId()
  const Heading = `h${headingLevel}` as const

  return (
    <section className={cn('flex flex-col gap-1.5', className)}>
      <Heading className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? contentId : undefined}
          onClick={onToggle}
          className={cn(
            'flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left transition-colors',
            'hover:bg-accent/60 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
            open ? 'bg-accent/40' : 'bg-card',
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
              !open && '-rotate-90',
            )}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm leading-snug font-semibold">{title}</span>
            {meta !== undefined && meta !== null && (
              <span className="text-muted-foreground text-xs font-normal">{meta}</span>
            )}
          </span>
        </button>
      </Heading>
      {open && <div id={contentId}>{children}</div>}
    </section>
  )
}
