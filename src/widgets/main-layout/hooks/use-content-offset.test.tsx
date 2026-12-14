import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'

// Hook
import { useContentOffset } from './use-content-offset'

/**
 * Altura que o jsdom não calcula: a faixa é um nó de verdade, mas sem layout,
 * e todo `getBoundingClientRect` de lá devolve zero.
 */
function stubBannerHeight(height: number) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ height } as DOMRect)
}

/**
 * O que o layout monta: o ref de callback ligado ao nó da faixa. Sem a faixa
 * (sessão real), o ref fica sem nó — o mesmo caminho de `withBanner={false}`.
 */
function Probe({ isMobile, withBanner = true }: { isMobile: boolean; withBanner?: boolean }) {
  const { bannerRef, contentOffset } = useContentOffset(isMobile)

  return (
    <>
      {withBanner ? <div ref={bannerRef} data-testid="faixa" /> : null}
      <span data-testid="offset">{contentOffset}</span>
    </>
  )
}

function publishedOffset() {
  return document.documentElement.style.getPropertyValue('--app-content-offset')
}

describe('useContentOffset — publicação do chrome', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.documentElement.style.removeProperty('--app-content-offset')
  })

  it('publica no :root a navbar somada à faixa medida no mobile', () => {
    stubBannerHeight(56)

    const { getByTestId } = render(<Probe isMobile />)

    expect(getByTestId('offset').textContent).toBe('calc(3.5rem + 56px)')
    expect(publishedOffset()).toBe('calc(3.5rem + 56px)')
  })

  it('no desktop publica só a faixa — a navbar do mobile não existe lá', () => {
    stubBannerHeight(36)

    render(<Probe isMobile={false} />)

    expect(publishedOffset()).toBe('36px')
  })

  it('sem faixa, o que sobra é a navbar no mobile e nada no desktop', () => {
    const mobile = render(<Probe isMobile withBanner={false} />)
    expect(publishedOffset()).toBe('3.5rem')

    mobile.unmount()
    render(<Probe isMobile={false} withBanner={false} />)
    expect(publishedOffset()).toBe('0px')
  })

  it('limpa a variável quando o layout desmonta', () => {
    stubBannerHeight(36)

    const { unmount } = render(<Probe isMobile={false} />)
    expect(publishedOffset()).toBe('36px')

    unmount()
    expect(publishedOffset()).toBe('')
  })
})
