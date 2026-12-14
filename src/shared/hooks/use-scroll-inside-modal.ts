// React
import { useRef } from 'react'

// Lib
import { canScrollWithin } from '#/shared/lib/scroll-within.lib'

// Types
import type { TouchEventHandler, WheelEventHandler } from 'react'

/** Os handlers de rolagem do conteúdo de um overlay. */
export type ScrollInsideModalHandlers = {
  onWheel?: WheelEventHandler<HTMLDivElement>
  onTouchStart?: TouchEventHandler<HTMLDivElement>
  onTouchMove?: TouchEventHandler<HTMLDivElement>
}

/**
 * Deixa o conteúdo de um overlay não modal rolar quando ele é aberto dentro de
 * um modal.
 *
 * O overlay (popover, menu com `modal={false}`) é desenhado no `body`, fora do
 * modal que o abriu. O modal trava a rolagem cancelando, no `document`, a roda
 * e o toque de tudo o que não é dele, e a lista do overlay não rolava. O gesto
 * que vai rolar algo dentro do overlay para antes de chegar lá; o resto segue,
 * e a trava continua valendo na ponta da lista (`scroll-within.lib`).
 *
 * Ser modal também resolveria, mas travaria o resto da tela e o Tab enquanto o
 * overlay está aberto.
 *
 * @param handlers Os handlers de quem usa o overlay, que rodam primeiro.
 * @returns Os handlers para o conteúdo do overlay.
 */
export function useScrollInsideModal({
  onWheel,
  onTouchStart,
  onTouchMove,
}: ScrollInsideModalHandlers): Required<ScrollInsideModalHandlers> {
  /** Altura do último toque, para saber para onde o dedo está arrastando. */
  const lastTouchY = useRef<number | null>(null)

  return {
    onWheel: (event) => {
      onWheel?.(event)

      if (canScrollWithin(event.target, event.currentTarget, event.deltaY)) {
        event.stopPropagation()
      }
    },
    onTouchStart: (event) => {
      onTouchStart?.(event)
      lastTouchY.current = event.touches[0]?.clientY ?? null
    },
    onTouchMove: (event) => {
      onTouchMove?.(event)

      const touchY = event.touches[0]?.clientY
      const previousY = lastTouchY.current

      if (touchY === undefined || previousY === null) return

      lastTouchY.current = touchY

      // O dedo que sobe rola a lista para baixo, como a roda positiva.
      if (canScrollWithin(event.target, event.currentTarget, previousY - touchY)) {
        event.stopPropagation()
      }
    },
  }
}
