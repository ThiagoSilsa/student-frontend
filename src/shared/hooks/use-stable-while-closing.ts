// React
import { useEffect, useRef } from 'react'

/**
 * Mantém estável o valor exibido por um dialog durante a animação de fechamento.
 *
 * O problema: o componente pai tipicamente zera o estado que alimenta o modal
 * (`formState`, `selectedItem`, …) no mesmo instante em que fecha o dialog. Como
 * o fechamento é animado (~200ms), o conteúdo esvazia ou remonta enquanto o
 * modal ainda está visível — um flicker feio no meio da animação.
 *
 * A solução: guardar o último valor visto enquanto aberto e devolvê-lo enquanto
 * fechado. Assim o conteúdo continua na tela até a animação terminar.
 *
 * @param value - Valor que alimenta o conteúdo do dialog.
 * @param open - Se o dialog está aberto.
 * @returns O valor atual quando aberto; o último valor visto aberto quando fechado.
 *
 * @example
 * const stableCourse = useStableWhileClosing(course, open)
 * // stableCourse continua preenchido durante a animação, mesmo com `course` já null
 */
export function useStableWhileClosing<T>(value: T, open: boolean): T {
  const lastOpenValue = useRef(value)

  useEffect(() => {
    if (open) {
      lastOpenValue.current = value
    }
  }, [open, value])

  return open ? value : lastOpenValue.current
}
