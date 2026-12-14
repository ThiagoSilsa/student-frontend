import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'

// Hooks
import { useFitToViewport } from './use-fit-to-viewport'

/** Onde o elemento está na tela, controlado por teste. */
const position = { top: 0 }

function Probe() {
  const ref = useFitToViewport<HTMLDivElement>(24)
  return <div ref={ref} data-testid="probe" />
}

describe('useFitToViewport', () => {
  beforeEach(() => {
    position.top = 200
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(900)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ top: position.top }) as DOMRect,
    )
    // O quadro de animação roda na hora: o que se testa é a conta, e não o adiamento.
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0)
      return 0
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // Abaixo do título, a altura de uma tela inteira terminaria fora da vista.
  it('cabe no que sobra da tela abaixo do elemento', () => {
    render(<Probe />)

    expect(screen.getByTestId('probe').style.maxHeight).toBe('676px')
  })

  it('cresce ao rolar, quando o elemento sobe', () => {
    render(<Probe />)

    position.top = 24
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    expect(screen.getByTestId('probe').style.maxHeight).toBe('852px')
  })

  it('não fica menor que o piso numa janela baixa', () => {
    position.top = 850

    render(<Probe />)

    expect(screen.getByTestId('probe').style.maxHeight).toBe('160px')
  })

  // O respiro da página muda com a bolinha do chat interno, sem re-render.
  it('lê o espaço livre a cada medição quando ele vem de uma conta', () => {
    const gap = { px: 24 }
    function ProbeWithReader() {
      const ref = useFitToViewport<HTMLDivElement>(() => gap.px)
      return <div ref={ref} data-testid="probe" />
    }

    render(<ProbeWithReader />)
    gap.px = 96
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    expect(screen.getByTestId('probe').style.maxHeight).toBe('604px')
  })
})
