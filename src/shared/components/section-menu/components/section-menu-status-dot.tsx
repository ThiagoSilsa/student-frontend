// Constants
import {
  SECTION_MENU_STATUS_DOT_TONES,
  SECTION_MENU_STATUS_MARKS,
} from '../constants/section-menu.constants'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { SectionMenuStatusDotProps } from '../types/section-menu.types'

/**
 * O sinal de um item do menu: o ponto âmbar na atenção e vermelho no crítico,
 * ou, nos passos de um assistente, o visto verde no feito e o traço cinza no
 * pulado. Ele é só o desenho: quem o usa põe o `label` no nome acessível do item.
 */
export function SectionMenuStatusDot({ status }: SectionMenuStatusDotProps) {
  if (status.tone === 'done' || status.tone === 'skipped') {
    const mark = SECTION_MENU_STATUS_MARKS[status.tone]
    return (
      <mark.icon
        aria-hidden
        data-tone={status.tone}
        className={cn('size-4 shrink-0', mark.className)}
      />
    )
  }

  return (
    <span
      aria-hidden
      data-tone={status.tone}
      className={cn('size-[7px] shrink-0 rounded-full', SECTION_MENU_STATUS_DOT_TONES[status.tone])}
    />
  )
}
