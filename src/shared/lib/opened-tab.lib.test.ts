import { afterEach, describe, expect, it, vi } from 'vitest'

// Lib
import { detachFromOpener, isFirstLoadOfOpenedTab } from './opened-tab.lib'

/**
 * Simula a aba: quem a abriu e o tipo da carga da página.
 *
 * @param opener - O `window.opener` da aba.
 * @param type - O tipo da navegação, ou `null` sem registro de navegação.
 */
function stubTab(opener: unknown, type: NavigationTimingType | null) {
  vi.spyOn(window, 'opener', 'get').mockReturnValue(opener)
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue(
    type ? ([{ type }] as unknown as PerformanceEntryList) : [],
  )
}

describe('isFirstLoadOfOpenedTab', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('a primeira carga de uma aba aberta por outra conta', () => {
    stubTab({}, 'navigate')

    expect(isFirstLoadOfOpenedTab()).toBe(true)
  })

  it('a recarga e o voltar da aba aberta não contam', () => {
    stubTab({}, 'reload')
    expect(isFirstLoadOfOpenedTab()).toBe(false)

    stubTab({}, 'back_forward')
    expect(isFirstLoadOfOpenedTab()).toBe(false)
  })

  it('a aba que ninguém abriu não conta', () => {
    stubTab(null, 'navigate')

    expect(isFirstLoadOfOpenedTab()).toBe(false)
  })

  it('sem registro da navegação, não conta', () => {
    stubTab({}, null)

    expect(isFirstLoadOfOpenedTab()).toBe(false)
  })
})

describe('detachFromOpener', () => {
  const ownDescriptor = Object.getOwnPropertyDescriptor(window, 'opener')

  afterEach(() => {
    if (ownDescriptor) Object.defineProperty(window, 'opener', ownDescriptor)
    else Reflect.deleteProperty(window, 'opener')
  })

  // O ambiente de teste só lê o `opener`; o navegador também aceita escrever.
  it('a aba deixa de alcançar quem a abriu', () => {
    let opener: unknown = {}
    Object.defineProperty(window, 'opener', {
      configurable: true,
      get: () => opener,
      set: (value: unknown) => {
        opener = value
      },
    })

    detachFromOpener()

    expect(window.opener).toBeNull()
  })

  it('sem como escrever no `opener`, não falha', () => {
    expect(() => detachFromOpener()).not.toThrow()
  })
})
