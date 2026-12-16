import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

import { usePerformanceSearch } from './use-performance-search'

/* O estado da tela no endereço não leva a página ao topo (ADR 0001, adendo de 2026-12-16). */

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  getRouteApi: () => ({ useSearch: () => ({}), useNavigate: () => navigate }),
}))

beforeEach(() => navigate.mockReset())

describe('usePerformanceSearch (regras de Desempenho, §9)', () => {
  it('abrir uma disciplina, ordenar, trocar o período, a aba e o agrupamento não rolam a página', () => {
    const { result } = renderHook(() => usePerformanceSearch())

    act(() => {
      result.current.toggleDiscipline('d1', [])
      result.current.setSort({ key: 'accuracy', direction: 'desc' })
      result.current.setPeriod('30d')
      result.current.setTab('evolution')
      result.current.setGroupBy('week')
    })

    expect(navigate).toHaveBeenCalledTimes(5)
    for (const [options] of navigate.mock.calls) {
      expect(options).toMatchObject({ replace: true, resetScroll: false })
    }
  })
})
