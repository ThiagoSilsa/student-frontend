// React
import { useEffect, useId, useRef, useState } from 'react'

// Icons
import { ChevronDown } from 'lucide-react'

// Libs
import { cn } from '#/shared/lib/utils'

// Primitivos (import direto: este componente vive dentro de shared/components,
// importar do barrel criaria ciclo)
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/shared/components/ui/collapsible'

// Hooks
import { usePersistedOpen } from '../hooks/use-persisted-open'

// Types
import type { CollapsibleSectionProps } from '../types/collapsible-section.types'

/**
 * Um bloco de painel que se recolhe: o cabeçalho é um botão com o título e
 * uma linha de resumo, sempre visíveis; o corpo só monta aberto, então tabela
 * pesada não desenha com a seção fechada.
 *
 * Fecha por padrão. Com `storageKey`, lembra no navegador se a pessoa a deixou
 * aberta ou fechada. O botão fica dentro do título, se chama pelo título, é
 * descrito pelo resumo, leva `aria-expanded` e, aberto, `aria-controls` (o
 * Radix só aponta para o corpo quando ele está montado), e abre com Enter ou
 * Espaço.
 */
export function CollapsibleSection({
  title,
  summary,
  icon: Icon,
  defaultOpen = false,
  storageKey,
  reveal = false,
  headingLevel = 3,
  children,
  className,
}: CollapsibleSectionProps) {
  const persisted = usePersistedOpen(storageKey, defaultOpen)
  const sectionRef = useRef<HTMLElement>(null)
  const revealedRef = useRef(false)
  // Aberta pelo link, sem gravar; o primeiro clique da pessoa volta a mandar.
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!reveal || revealedRef.current) return
    revealedRef.current = true
    setRevealed(true)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [reveal])

  const open = revealed || persisted.open
  const setOpen = (next: boolean) => {
    setRevealed(false)
    persisted.setOpen(next)
  }
  const titleId = useId()
  const summaryId = useId()
  const Heading = `h${headingLevel}` as const

  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
      <section
        ref={sectionRef}
        aria-labelledby={titleId}
        className={cn('bg-card text-card-foreground scroll-mt-4 rounded-lg border', className)}
      >
        <Heading className="m-0">
          <CollapsibleTrigger
            aria-labelledby={titleId}
            aria-describedby={summary ? summaryId : undefined}
            className="hover:bg-muted/40 focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {Icon && <Icon className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden />}
            <span className="min-w-0 flex-1">
              <span id={titleId} className="block text-sm font-semibold tracking-tight">
                {title}
              </span>
              {summary && (
                <span
                  id={summaryId}
                  title={summary}
                  className="text-muted-foreground mt-0.5 block truncate text-sm font-normal"
                >
                  {summary}
                </span>
              )}
            </span>
            <ChevronDown
              className={cn(
                'text-muted-foreground h-4 w-4 shrink-0 transition-transform',
                open && 'rotate-180',
              )}
              aria-hidden
            />
          </CollapsibleTrigger>
        </Heading>

        <CollapsibleContent className="space-y-4 border-t px-4 py-4">{children}</CollapsibleContent>
      </section>
    </Collapsible>
  )
}
