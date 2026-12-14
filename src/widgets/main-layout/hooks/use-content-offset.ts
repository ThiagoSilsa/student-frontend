// React
import { useLayoutEffect, useState } from 'react'

// Lib
import { buildContentOffset } from '../lib/content-offset'

export interface UseContentOffsetReturn {
  /** Ref de callback para o elemento da Faixa global (ou `null` sem sessão demo). */
  bannerRef: (node: HTMLDivElement | null) => void
  /** Altura do chrome, já publicada em `--app-content-offset`. */
  contentOffset: string
}

/**
 * Mede a Faixa global e publica a altura do chrome que o conteúdo desconta.
 *
 * A faixa tem altura de conteúdo (o texto quebra em telas estreitas e no
 * idioma mais longo), então o valor não pode ser uma constante no CSS — é
 * medido no elemento e republicado quando muda. A medição acontece num
 * `useLayoutEffect` (antes do paint, para a página não pular) e é reavaliada
 * por `ResizeObserver`; sem faixa, o ref de callback entrega `null` e a conta
 * volta a ser só a navbar.
 *
 * A conta em si é a lib pura `buildContentOffset` — o hook só liga a medição
 * a ela.
 *
 * O valor sai em `:root`, e não no `<main>`: quem precisa dele não é só o
 * conteúdo, é também overlay em portal — um `Sheet` do Radix é montado no
 * `document.body`, fora do `<main>`, onde uma
 * variável declarada no elemento não chegaria. No `:root` ela é herdada pelo
 * `<main>` e por tudo que um portal montar.
 *
 * @param isMobile Se a viewport está abaixo do breakpoint do mobile.
 * @returns O ref que a faixa recebe e o valor do offset.
 */
export function useContentOffset(isMobile: boolean): UseContentOffsetReturn {
  const [bannerElement, setBannerElement] = useState<HTMLDivElement | null>(null)
  const [bannerHeightPx, setBannerHeightPx] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (!bannerElement) {
      setBannerHeightPx(null)
      return
    }

    const measure = () => setBannerHeightPx(bannerElement.getBoundingClientRect().height)

    measure()

    // Sem `ResizeObserver` (navegador antigo ou ambiente de teste sem ele), a
    // medida do primeiro paint já basta.
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(bannerElement)

    return () => observer.disconnect()
  }, [bannerElement])

  const contentOffset = buildContentOffset({ isMobile, bannerHeightPx })

  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--app-content-offset', contentOffset)

    return () => {
      root.style.removeProperty('--app-content-offset')
    }
  }, [contentOffset])

  return { bannerRef: setBannerElement, contentOffset }
}
