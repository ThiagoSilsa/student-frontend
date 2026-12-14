import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

import { usePeriodSearch } from './use-period-search'

describe('usePeriodSearch', () => {
  /*
    "Tudo" é o endereço sem período. Escolher "Tudo" no seletor, tirar a ficha
    do período e "Limpar filtros" deixam o mesmo endereço, em vez de um com
    `period=all` e outro sem nada.
  */
  it('escolher "Tudo" tira o período e as datas do endereço', () => {
    const updateSearch = vi.fn()
    const { result } = renderHook(() =>
      usePeriodSearch({
        search: { period: 'custom', createdFrom: '2026-09-01', createdTo: '2026-09-30' },
        updateSearch,
      }),
    )

    act(() => result.current.handlePeriodChange('all'))

    expect(updateSearch).toHaveBeenCalledWith({
      period: undefined,
      createdFrom: undefined,
      createdTo: undefined,
    })
  })

  it('um atalho vai para o endereço pelo nome', () => {
    const updateSearch = vi.fn()
    const { result } = renderHook(() => usePeriodSearch({ search: {}, updateSearch }))

    act(() => result.current.handlePeriodChange('3m'))

    expect(updateSearch).toHaveBeenCalledWith(expect.objectContaining({ period: '3m' }))
  })

  it('sem período no endereço, a escolha é "Tudo" e não há recorte', () => {
    const { result } = renderHook(() => usePeriodSearch({ search: {}, updateSearch: vi.fn() }))

    expect(result.current.period).toBe('all')
    expect(result.current.range).toBeNull()
  })
})
