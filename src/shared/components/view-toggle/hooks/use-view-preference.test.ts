// Testing
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Shared mocks
import { stubUnavailableStorage } from '#/shared/mocks/storage.test-support'

// Hook
import { useViewPreference } from './use-view-preference'

// Types
import type { ViewToggleValue } from '../types/view-toggle.types'

const PREFIX = 'screen-view-list'
const KEY = `${PREFIX}-user-1`

/** O hook de uma tela que abre em lista, como a Equipe. */
function useListFirst(userId: string | undefined, defaultView: ViewToggleValue = 'list') {
  return useViewPreference(PREFIX, userId, defaultView)
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('useViewPreference', () => {
  it.each<ViewToggleValue>(['list', 'grid'])(
    'abre em %s quando o usuário nunca escolheu e esse é o padrão da tela',
    (defaultView) => {
      const { result } = renderHook(() => useListFirst('user-1', defaultView))
      expect(result.current.view).toBe(defaultView)
    },
  )

  it('abre como o usuário deixou da última vez', () => {
    localStorage.setItem(KEY, 'false')
    const { result } = renderHook(() => useListFirst('user-1'))
    expect(result.current.view).toBe('grid')
  })

  it('valor estranho na chave conta como nada gravado', () => {
    localStorage.setItem(KEY, 'grid')
    const { result } = renderHook(() => useListFirst('user-1'))
    expect(result.current.view).toBe('list')
  })

  it('abre no padrão quando o navegador não deixa ler, e trocar não quebra a tela', () => {
    const storage = stubUnavailableStorage('localStorage')
    const { result } = renderHook(() => useListFirst('user-1'))

    expect(result.current.view).toBe('list')
    expect(storage.getItem).toHaveBeenCalled()
    expect(() => act(() => result.current.setView('grid'))).not.toThrow()
    expect(result.current.view).toBe('grid')
  })

  it('trocar guarda a escolha na chave do usuário', () => {
    const { result } = renderHook(() => useListFirst('user-1'))

    act(() => result.current.setView('grid'))

    expect(result.current.view).toBe('grid')
    expect(localStorage.getItem(KEY)).toBe('false')
    expect(renderHook(() => useListFirst('user-1')).result.current.view).toBe('grid')
  })

  it('a sessão que chega depois traz a preferência do usuário', () => {
    localStorage.setItem(KEY, 'false')
    const { result, rerender } = renderHook(({ userId }) => useListFirst(userId), {
      initialProps: { userId: undefined as string | undefined },
    })

    expect(result.current.view).toBe('list')

    rerender({ userId: 'user-1' })

    expect(result.current.view).toBe('grid')
  })

  it('a troca feita antes de a sessão chegar fica, e é gravada para quem chegou', () => {
    localStorage.setItem(KEY, 'true')
    const { result, rerender } = renderHook(({ userId }) => useListFirst(userId), {
      initialProps: { userId: undefined as string | undefined },
    })

    act(() => result.current.setView('grid'))
    rerender({ userId: 'user-1' })

    expect(result.current.view).toBe('grid')
    expect(localStorage.getItem(KEY)).toBe('false')
  })

  it('a troca de um usuário não passa para o seguinte', () => {
    const { result, rerender } = renderHook(({ userId }) => useListFirst(userId), {
      initialProps: { userId: 'user-1' },
    })

    act(() => result.current.setView('grid'))
    rerender({ userId: 'user-2' })

    expect(result.current.view).toBe('list')
    expect(localStorage.getItem(`${PREFIX}-user-2`)).toBeNull()
  })

  it('sem sessão, troca na tela e não grava nada', () => {
    const { result } = renderHook(() => useListFirst(undefined))

    act(() => result.current.setView('grid'))

    expect(result.current.view).toBe('grid')
    expect(localStorage.length).toBe(0)
  })
})
