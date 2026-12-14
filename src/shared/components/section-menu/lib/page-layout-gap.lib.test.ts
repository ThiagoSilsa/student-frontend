import { afterEach, describe, expect, it } from 'vitest'

// Lib
import { pageLayoutBottomGap } from './page-layout-gap.lib'

/** Monta `elemento` dentro de uma página com o respiro de baixo dado. */
function mountInPage(paddingBottom?: string) {
  const layout = document.createElement('div')
  layout.dataset.slot = 'page-layout'
  if (paddingBottom) layout.style.paddingBottom = paddingBottom

  const element = document.createElement('div')
  layout.appendChild(element)
  document.body.appendChild(layout)

  return element
}

describe('pageLayoutBottomGap', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('lê o respiro de baixo da página', () => {
    expect(pageLayoutBottomGap(mountInPage('96px'))).toBe(96)
  })

  it('vale o respiro padrão quando a página vem sem respiro calculado', () => {
    expect(pageLayoutBottomGap(mountInPage())).toBe(40)
  })

  it('vale o respiro padrão fora de uma página', () => {
    const element = document.createElement('div')
    document.body.appendChild(element)

    expect(pageLayoutBottomGap(element)).toBe(40)
  })
})
