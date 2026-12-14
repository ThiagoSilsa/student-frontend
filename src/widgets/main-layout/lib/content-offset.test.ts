import { describe, expect, it } from 'vitest'

// Lib
import { buildContentOffset } from './content-offset'

describe('buildContentOffset', () => {
  it('soma a navbar e a faixa no mobile', () => {
    expect(buildContentOffset({ isMobile: true, bannerHeightPx: 36 })).toBe('calc(3.5rem + 36px)')
  })

  it('no mobile sem faixa, desconta só a navbar', () => {
    expect(buildContentOffset({ isMobile: true, bannerHeightPx: null })).toBe('3.5rem')
  })

  it('no desktop a navbar do mobile não entra na conta', () => {
    expect(buildContentOffset({ isMobile: false, bannerHeightPx: 36 })).toBe('36px')
  })

  it('fora do mobile e sem faixa, não há o que descontar', () => {
    expect(buildContentOffset({ isMobile: false, bannerHeightPx: null })).toBe('0px')
  })

  it('preserva altura fracionária medida', () => {
    // O `ResizeObserver` devolve frações; arredondar aqui desalinharia a
    // página da altura real da faixa.
    expect(buildContentOffset({ isMobile: true, bannerHeightPx: 36.5 })).toBe(
      'calc(3.5rem + 36.5px)',
    )
  })

  it('trata altura zero ou inválida como ausência de faixa', () => {
    expect(buildContentOffset({ isMobile: true, bannerHeightPx: 0 })).toBe('3.5rem')
    expect(buildContentOffset({ isMobile: true, bannerHeightPx: Number.NaN })).toBe('3.5rem')
    expect(buildContentOffset({ isMobile: false, bannerHeightPx: Number.POSITIVE_INFINITY })).toBe(
      '0px',
    )
  })
})
