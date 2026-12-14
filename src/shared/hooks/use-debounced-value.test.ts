import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDebouncedValue } from './use-debounced-value'

// ---------------------------------------------------------------------------
// useDebouncedValue
// ---------------------------------------------------------------------------
describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebouncedValue('hello', 500))
    expect(result.current).toBe('hello')
  })

  it('should update debounced value after delay', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebouncedValue(value, delay), {
      initialProps: { value: 'hello', delay: 500 },
    })

    expect(result.current).toBe('hello')

    rerender({ value: 'world', delay: 500 })

    // Ainda nao passou o delay
    expect(result.current).toBe('hello')

    // Avanca o tempo
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(result.current).toBe('world')
  })

  it('should not update if value changes again before delay', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebouncedValue(value, delay), {
      initialProps: { value: 'a', delay: 500 },
    })

    rerender({ value: 'ab', delay: 500 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    rerender({ value: 'abc', delay: 500 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    // Ainda nao passou 500ms desde a ultima mudanca
    expect(result.current).toBe('a')

    act(() => {
      vi.advanceTimersByTime(300)
    })

    // Agora passou 500ms desde 'abc'
    expect(result.current).toBe('abc')
  })
})
