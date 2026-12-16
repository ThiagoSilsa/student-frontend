import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'

import { useLearnSearchParams } from './use-learn-search-params'

/* O Aprendizado no endereço (regras de Aprendizado, §2.5; ADR 0001, adendo de 2026-12-16). */

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  getRouteApi: () => ({ useSearch: () => ({}), useNavigate: () => navigate }),
}))

beforeEach(() => navigate.mockReset())

describe('useLearnSearchParams', () => {
  it('abrir disciplinas, buscar e trocar a vista mantêm a rolagem', () => {
    const { result } = renderHook(() => useLearnSearchParams())

    result.current.update({ open: ['d1'] })

    expect(navigate).toHaveBeenCalledWith({
      search: { open: ['d1'] },
      replace: true,
      resetScroll: false,
    })
  })

  it('abrir outro assunto leva ao topo, onde ele começa', () => {
    const { result } = renderHook(() => useLearnSearchParams())

    result.current.update({ topicId: 't1' }, 'top')

    expect(navigate).toHaveBeenCalledWith({ search: { topicId: 't1' }, replace: true })
  })
})
