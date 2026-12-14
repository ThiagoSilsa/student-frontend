// React
import { useLayoutEffect, useRef } from 'react'

/** Menor altura que o menu recebe, para não virar uma fresta numa janela baixa. */
const MIN_HEIGHT_PX = 160

/**
 * Limita a altura do elemento ao que sobra da tela abaixo dele, e atualiza ao
 * rolar e ao redimensionar.
 *
 * Existe para o menu fixo das telas com seções. Com a altura de uma tela
 * inteira, ele começava abaixo do título da página e terminava fora da vista:
 * para chegar ao último item, era preciso rolar a página e depois o menu. Medido
 * pela posição de agora, o menu cabe inteiro na tela desde o início, e uma
 * rolagem só (a dele) alcança o fim.
 *
 * A altura sai direto no estilo, sem estado: rolar não renderiza nada. As
 * medições se juntam num quadro de animação por vez.
 *
 * @param bottomGap Espaço livre entre o elemento e o pé da tela, em pixels, ou
 *   a conta que o lê a cada medição (um espaço que muda sem re-render).
 * @returns A ref a pôr no elemento.
 */
export function useFitToViewport<T extends HTMLElement>(
  bottomGap: number | ((element: T) => number),
) {
  const ref = useRef<T>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    let frame = 0

    const update = () => {
      frame = 0
      const top = element.getBoundingClientRect().top
      const gap = typeof bottomGap === 'function' ? bottomGap(element) : bottomGap
      const available = window.innerHeight - top - gap
      element.style.maxHeight = `${Math.max(MIN_HEIGHT_PX, available)}px`
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()

    // Só a janela: é ela que rola a página (o `<main>` não tem rolagem própria).
    // Na captura, a rolagem da própria lista do menu, de uma tabela ou de um
    // seletor também mediria o menu, sem que ele tenha saído do lugar.
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    // Um aviso que aparece acima do menu (a Faixa global, um banner) o empurra
    // sem rolagem nem redimensionamento da janela.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    observer?.observe(document.body)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer?.disconnect()
    }
  }, [bottomGap])

  return ref
}
