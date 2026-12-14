// Icons
import { CircleCheck, Minus } from 'lucide-react'

// Types
import type { LucideIcon } from 'lucide-react'
import type { SectionMenuDotTone, SectionMenuMarkTone } from '../types/section-menu.types'

/** A cor do ponto de aviso de um item, pelo tom. */
export const SECTION_MENU_STATUS_DOT_TONES: Record<SectionMenuDotTone, string> = {
  warning: 'bg-warning',
  critical: 'bg-destructive',
}

/** O ícone e a cor do sinal de um passo: o visto verde no feito e o traço cinza no pulado. */
export const SECTION_MENU_STATUS_MARKS: Record<
  SectionMenuMarkTone,
  { icon: LucideIcon; className: string }
> = {
  done: { icon: CircleCheck, className: 'text-emerald-600 dark:text-emerald-400' },
  skipped: { icon: Minus, className: 'text-muted-foreground' },
}

/** O título de um grupo do menu, em caixa alta e sem ícone. */
export const SECTION_MENU_GROUP_TITLE_CLASS =
  'text-muted-foreground px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider uppercase'

/** Um item do menu, de seção ou de ação; o de seção aberta ganha o destaque por cima. */
export const SECTION_MENU_ITEM_CLASS =
  'hover:bg-muted focus-visible:ring-ring flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-left text-sm transition-colors hover:cursor-pointer focus-visible:ring-2 focus-visible:outline-none'
