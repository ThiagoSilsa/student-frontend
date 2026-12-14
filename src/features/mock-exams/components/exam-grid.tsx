// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { ExamGridItem, ExamGridProps } from '../types/mock-exams-components.types'

/** A cor de cada estado: marcada preenchida; na revisão, verde, vermelho e cinza. */
const STATUS_CLASS: Record<ExamGridItem['status'], string> = {
  marked: 'bg-primary text-primary-foreground border-primary',
  empty: 'bg-background',
  correct: 'bg-emerald-500 text-white border-emerald-500',
  wrong: 'bg-destructive text-white border-destructive',
  blank: 'bg-muted text-muted-foreground',
}

/**
 * A grade das questões (regras de Simulados, §4.3 e §7.2): cada número abre a
 * questão; a aberta fica destacada.
 */
export function ExamGrid({ items, current, label, onOpen }: ExamGridProps) {
  return (
    <nav aria-label={label}>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1.5">
        {items.map((item) => (
          <li key={item.position}>
            <button
              type="button"
              onClick={() => onOpen(item.position)}
              aria-current={item.position === current ? 'step' : undefined}
              className={cn(
                'focus-visible:ring-ring/50 h-9 w-full rounded-md border text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-[3px]',
                STATUS_CLASS[item.status],
                item.position === current && 'ring-ring ring-2 ring-offset-1',
              )}
            >
              {item.position}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
