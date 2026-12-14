import { renderHook, act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Hooks
import { COMFORTABLE_LOADING_MS, useComfortableLoading } from './use-comfortable-loading'

/** Renderiza o hook com o `loading` cru controlado pelo teste. */
function render(loading: boolean, minMs = COMFORTABLE_LOADING_MS) {
  return renderHook(({ value }) => useComfortableLoading(value, minMs), {
    initialProps: { value: loading },
  })
}

describe('useComfortableLoading', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('não fabrica espera para quem já tem os dados', () => {
    // O piso é para o esqueleto que existiu. Carregamento que nunca começou não
    // pode virar meio segundo de esqueleto.
    const { result } = render(false)

    expect(result.current).toBe(false)

    act(() => {
      vi.advanceTimersByTime(COMFORTABLE_LOADING_MS * 2)
    })

    expect(result.current).toBe(false)
  })

  it('acende na mesma renderização em que o carregamento começa', () => {
    // Se dependesse de um efeito, sobraria um quadro sem esqueleto — o piscar
    // que o hook existe para evitar.
    const { result, rerender } = render(false)

    rerender({ value: true })

    expect(result.current).toBe(true)
  })

  it('segura o esqueleto quando a resposta chega antes do piso', () => {
    const { result, rerender } = render(true)

    act(() => {
      vi.advanceTimersByTime(40)
    })

    rerender({ value: false })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(COMFORTABLE_LOADING_MS - 41)
    })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })

  it('não acrescenta tempo a carregamento mais longo que o piso', () => {
    const { result, rerender } = render(true)

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    rerender({ value: false })

    // O piso já se cumpriu enquanto a requisição corria: solta no próximo
    // ciclo, sem esperar mais nada.
    act(() => {
      vi.advanceTimersByTime(0)
    })

    expect(result.current).toBe(false)
  })

  it('conta do início da exibição, e não de cada mudança do sinal', () => {
    // Carregamento que pisca no sinal cru (falso e verdadeiro de novo) mostra
    // um esqueleto contínuo: o piso é sobre o que se vê, não sobre o sinal.
    const { result, rerender } = render(true)

    act(() => {
      vi.advanceTimersByTime(300)
    })

    rerender({ value: false })
    rerender({ value: true })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(400)
    })

    rerender({ value: false })

    act(() => {
      vi.advanceTimersByTime(0)
    })

    expect(result.current).toBe(false)
  })

  it('recomeça a contagem num carregamento novo', () => {
    const { result, rerender } = render(true)

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    rerender({ value: false })
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(result.current).toBe(false)

    rerender({ value: true })
    rerender({ value: false })

    act(() => {
      vi.advanceTimersByTime(COMFORTABLE_LOADING_MS - 1)
    })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })

  it('aceita um piso próprio', () => {
    const { result, rerender } = render(true, 100)

    rerender({ value: false })

    act(() => {
      vi.advanceTimersByTime(99)
    })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })
})
