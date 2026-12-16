import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

// Hook
import { usePerformance } from './use-performance'

// Services
import performanceService from '../services/performance.service'

// Types
import type { Performance } from '../types/performance.types'

vi.mock('../services/performance.service', () => ({
  default: { get: vi.fn(), subjects: vi.fn() },
}))

const get = vi.mocked(performanceService.get)
const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'

function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
}

describe('usePerformance (regras de Desempenho, §4.18)', () => {
  it('pede com o curso ativo, para os nomes do edital', async () => {
    get.mockReset()
    get.mockResolvedValue({} as Performance)
    const { result } = renderHook(() => usePerformance(COURSE), { wrapper: wrapper() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(get).toHaveBeenCalledWith(COURSE)
  })

  it('espera o curso ativo carregar antes de pedir', () => {
    get.mockReset()
    const { result } = renderHook(() => usePerformance(null, false), { wrapper: wrapper() })
    expect(get).not.toHaveBeenCalled()
    expect(result.current.fetchStatus).toBe('idle')
  })
})
