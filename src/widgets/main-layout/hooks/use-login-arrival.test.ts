import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

// Hook
import { useLoginArrival } from './use-login-arrival'

// Config
import { LOGIN_ARRIVAL_MS } from '../config/login-arrival-classes'

const mockHasLoginArrival = vi.fn()
const mockClearLoginArrival = vi.fn()

vi.mock('#/shared/lib/login-arrival.lib', () => ({
  hasLoginArrival: () => mockHasLoginArrival(),
  clearLoginArrival: () => mockClearLoginArrival(),
}))

describe('useLoginArrival', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockHasLoginArrival.mockReset()
    mockClearLoginArrival.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('anima quando o layout monta vindo do login', () => {
    mockHasLoginArrival.mockReturnValue(true)

    const { result } = renderHook(() => useLoginArrival())

    expect(result.current).toBe(true)
  })

  // Recarregar a página ou restaurar a sessão não passa pelo login.
  it('não anima quando monta sem vir do login', () => {
    mockHasLoginArrival.mockReturnValue(false)

    const { result } = renderHook(() => useLoginArrival())

    expect(result.current).toBe(false)
  })

  it('para de animar quando a chegada termina', () => {
    mockHasLoginArrival.mockReturnValue(true)

    const { result } = renderHook(() => useLoginArrival())

    act(() => {
      vi.advanceTimersByTime(LOGIN_ARRIVAL_MS - 1)
    })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })

  // A marca é apagada só depois de montar, e uma vez: renderizar de novo não a apaga outra vez.
  it('apaga a marca depois de montar', () => {
    mockHasLoginArrival.mockReturnValue(true)

    const { rerender } = renderHook(() => useLoginArrival())
    rerender()
    rerender()

    expect(mockClearLoginArrival).toHaveBeenCalledTimes(1)
  })
})
