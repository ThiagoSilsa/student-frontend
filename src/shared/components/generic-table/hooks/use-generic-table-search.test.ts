import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGenericTableSearch } from './use-generic-table-search'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------
const mockNavigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

type SearchParams = {
  limit?: number
  offset?: number
  name?: string
  isActive?: boolean
  sortBy?: string
  sortOrder?: 'ASC' | 'DESC'
}

const DEFAULT_PATH = '/management/units/$unitId'

// ---------------------------------------------------------------------------
// useGenericTableSearch
// ---------------------------------------------------------------------------
describe('useGenericTableSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ─── Initial state ───────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should derive pageIndex and pageSize from search params', () => {
      const search: SearchParams = { limit: 20, offset: 40 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      expect(result.current.limit).toBe(20)
      expect(result.current.offset).toBe(40)
      expect(result.current.pageSize).toBe(20)
      expect(result.current.pageIndex).toBe(2) // 40 / 20 = 2
    })

    it('should default pageSize to 10 when limit is not provided', () => {
      const search: SearchParams = {}
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      expect(result.current.pageSize).toBe(10)
      expect(result.current.pageIndex).toBe(0)
    })

    it('should set sorting to empty array when sortBy/sortOrder are missing', () => {
      const search: SearchParams = {}
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      expect(result.current.sorting).toEqual([])
    })

    it('should derive sorting state from sortBy and sortOrder', () => {
      const search: SearchParams = { sortBy: 'name', sortOrder: 'DESC' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      expect(result.current.sorting).toEqual([{ id: 'name', desc: true }])
    })

    it('should derive sorting with desc=false for asc order', () => {
      const search: SearchParams = { sortBy: 'weight', sortOrder: 'ASC' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      expect(result.current.sorting).toEqual([{ id: 'weight', desc: false }])
    })
  })

  // ─── updateSearch ────────────────────────────────────────────────────────

  describe('updateSearch', () => {
    it('should navigate with merged params and reset offset to 0', () => {
      const search: SearchParams = { limit: 10, offset: 40, name: 'original' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 40, name: 'original' }
        return fn(previous)
      })

      act(() => {
        result.current.updateSearch({ name: 'updated' })
      })

      expect(mockNavigate).toHaveBeenCalledTimes(1)
      const navigateArg = mockNavigate.mock.calls[0][0]

      // Invoca a funcao search para ver o resultado
      const previous = { limit: 10, offset: 40, name: 'original' }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 10, offset: 0, name: 'updated' })
      // Sem a opção, o navigate recebe o padrão do router (empilha a entrada), como antes.
      expect(navigateArg.replace).toBeUndefined()
    })

    it('with replace, swaps the history entry instead of pushing one', () => {
      const search: SearchParams = { limit: 10, offset: 40, name: 'original' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      act(() => {
        result.current.updateSearch({ name: undefined }, { replace: true })
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      expect(navigateArg).toMatchObject({ to: DEFAULT_PATH, replace: true })
      expect(navigateArg.search({ limit: 10, offset: 40, name: 'original' })).toEqual({
        limit: 10,
        offset: 0,
      })
    })

    it('should clean undefined and empty values from search params', () => {
      const search: SearchParams = { limit: 10, offset: 20, name: 'test' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 20, name: 'test' }
        return fn(previous)
      })

      act(() => {
        result.current.updateSearch({ name: '', isActive: undefined })
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 20, name: 'test' }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 10, offset: 0 })
      expect(resolved).not.toHaveProperty('name')
      expect(resolved).not.toHaveProperty('isActive')
    })
  })

  // ─── updatePagination ────────────────────────────────────────────────────

  describe('updatePagination', () => {
    it('should navigate with merged params WITHOUT resetting offset', () => {
      const search: SearchParams = { limit: 10, offset: 20 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 20 }
        return fn(previous)
      })

      act(() => {
        result.current.updatePagination({ isActive: true })
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 20 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 10, offset: 20, isActive: true })
    })
  })

  // ─── updateOffset ────────────────────────────────────────────────────────

  describe('updateOffset', () => {
    it('should navigate with the new offset', () => {
      const search: SearchParams = { limit: 10, offset: 0 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 0 }
        return fn(previous)
      })

      act(() => {
        result.current.updateOffset(30)
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 0 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 10, offset: 30 })
    })
  })

  // ─── updateLimit ─────────────────────────────────────────────────────────

  describe('updateLimit', () => {
    it('should navigate with new limit and reset offset to 0', () => {
      const search: SearchParams = { limit: 10, offset: 40 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 40 }
        return fn(previous)
      })

      act(() => {
        result.current.updateLimit(20)
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 40 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 20, offset: 0 })
    })
  })

  // ─── onPageChange ────────────────────────────────────────────────────────

  describe('onPageChange', () => {
    it('should compute new offset based on page number and pageSize', () => {
      const search: SearchParams = { limit: 10, offset: 0 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 0 }
        return fn(previous)
      })

      act(() => {
        result.current.onPageChange(3) // pagina 3 -> offset = 3 * 10 = 30
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 0 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 10, offset: 30 })
    })
  })

  // ─── onPageSizeChange ────────────────────────────────────────────────────

  describe('onPageSizeChange', () => {
    it('should update limit and reset offset', () => {
      const search: SearchParams = { limit: 10, offset: 40 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { limit: 10, offset: 40 }
        return fn(previous)
      })

      act(() => {
        result.current.onPageSizeChange(20)
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { limit: 10, offset: 40 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ limit: 20, offset: 0 })
    })
  })

  // ─── onSortingChange ─────────────────────────────────────────────────────

  describe('onSortingChange', () => {
    it('should set sortBy and sortOrder asc when sorting by a column ascending', () => {
      const search: SearchParams = {}
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = {}
        return fn(previous)
      })

      act(() => {
        result.current.onSortingChange([{ id: 'name', desc: false }])
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = {}
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ sortBy: 'name', sortOrder: 'ASC', offset: 0 })
    })

    it('should set sortOrder desc when sorting descending', () => {
      const search: SearchParams = {}
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = {}
        return fn(previous)
      })

      act(() => {
        result.current.onSortingChange([{ id: 'weight', desc: true }])
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = {}
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ sortBy: 'weight', sortOrder: 'DESC', offset: 0 })
    })

    it('should clear sortBy and sortOrder when sorting is cleared', () => {
      const search: SearchParams = { sortBy: 'name', sortOrder: 'ASC', offset: 20 }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { sortBy: 'name', sortOrder: 'ASC', offset: 20 }
        return fn(previous)
      })

      act(() => {
        result.current.onSortingChange([])
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { sortBy: 'name', sortOrder: 'ASC', offset: 20 }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ offset: 0 })
      expect(resolved).not.toHaveProperty('sortBy')
      expect(resolved).not.toHaveProperty('sortOrder')
    })

    it('should reset offset to 0 when sorting changes', () => {
      const search: SearchParams = { offset: 50, sortBy: 'name', sortOrder: 'ASC' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { offset: 50, sortBy: 'name', sortOrder: 'ASC' }
        return fn(previous)
      })

      act(() => {
        result.current.onSortingChange([{ id: 'weight', desc: false }])
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { offset: 50, sortBy: 'name', sortOrder: 'ASC' }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ sortBy: 'weight', sortOrder: 'ASC', offset: 0 })
    })

    it('should support functional updater (prev => new)', () => {
      const search: SearchParams = { sortBy: 'name', sortOrder: 'ASC' }
      const { result } = renderHook(() =>
        useGenericTableSearch<SearchParams>({ path: DEFAULT_PATH, search }),
      )

      mockNavigate.mockImplementation(({ search: fn }: any) => {
        const previous = { sortBy: 'name', sortOrder: 'ASC' }
        return fn(previous)
      })

      act(() => {
        result.current.onSortingChange((prev) => {
          expect(prev).toEqual([{ id: 'name', desc: false }])
          return [{ id: 'weight', desc: true }]
        })
      })

      const navigateArg = mockNavigate.mock.calls[0][0]
      const previous = { sortBy: 'name', sortOrder: 'ASC' }
      const resolved = navigateArg.search(previous)
      expect(resolved).toEqual({ sortBy: 'weight', sortOrder: 'DESC', offset: 0 })
    })
  })
})
