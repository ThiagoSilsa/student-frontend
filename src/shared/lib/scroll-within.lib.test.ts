// Testing
import { afterEach, describe, expect, it } from 'vitest'

// Lib
import { canScrollWithin } from './scroll-within.lib'

/**
 * Lista que transborda, dentro de uma caixa que não rola.
 *
 * O jsdom não calcula layout: a lista ganha as medidas de quem tem mais itens
 * do que cabe.
 */
function buildList(scrollTop: number) {
  const box = document.createElement('div')
  const list = document.createElement('div')
  const option = document.createElement('p')

  list.style.overflowY = 'auto'
  Object.defineProperty(list, 'scrollHeight', { value: 500 })
  Object.defineProperty(list, 'clientHeight', { value: 100 })
  list.scrollTop = scrollTop

  list.append(option)
  box.append(list)
  document.body.append(box)

  return { box, list, option }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('canScrollWithin', () => {
  it('no meio da lista, rola para os dois lados', () => {
    const { box, option } = buildList(200)

    expect(canScrollWithin(option, box, 100)).toBe(true)
    expect(canScrollWithin(option, box, -100)).toBe(true)
  })

  it('no fim da lista, não rola mais para baixo', () => {
    const { box, option } = buildList(400)

    expect(canScrollWithin(option, box, 100)).toBe(false)
    expect(canScrollWithin(option, box, -100)).toBe(true)
  })

  it('no começo da lista, não rola mais para cima', () => {
    const { box, option } = buildList(0)

    expect(canScrollWithin(option, box, -100)).toBe(false)
    expect(canScrollWithin(option, box, 100)).toBe(true)
  })

  it('sem movimento vertical, não há o que rolar', () => {
    const { box, option } = buildList(200)

    expect(canScrollWithin(option, box, 0)).toBe(false)
  })

  it('o que não rola não conta, mesmo transbordando', () => {
    const { box, list, option } = buildList(200)

    list.style.overflowY = 'visible'

    expect(canScrollWithin(option, box, 100)).toBe(false)
  })

  it('fora da caixa no DOM não conta, como o Select aberto dentro do popover', () => {
    // O Select é desenhado em outro ponto do `body`, e a trava dele é quem
    // responde pelo gesto.
    const { option } = buildList(200)
    const popover = document.createElement('div')

    document.body.append(popover)

    expect(canScrollWithin(option, popover, 100)).toBe(false)
  })

  it('não procura acima da caixa', () => {
    const { list, option } = buildList(200)
    const inner = document.createElement('span')

    option.append(inner)

    expect(canScrollWithin(inner, option, 100)).toBe(false)
    expect(canScrollWithin(inner, list, 100)).toBe(true)
  })
})
