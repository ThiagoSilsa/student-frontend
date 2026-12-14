import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getLastCopy, isCopiedBy, markCopied, subscribeLastCopy } from './last-copy.lib'

// Constants
import { COPIED_FEEDBACK_MS } from '../constants/copy-button.constants'

describe('last-copy.lib', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    // Deixa o ✓ sumir: o estado é do módulo e passaria para o próximo teste.
    vi.advanceTimersByTime(COPIED_FEEDBACK_MS)
    vi.useRealTimers()
  })

  it('guarda a última cópia e a apaga 2 s depois', () => {
    markCopied('a', 'https://x')

    expect(getLastCopy()).toEqual({ owner: 'a', value: 'https://x' })

    vi.advanceTimersByTime(COPIED_FEEDBACK_MS)

    expect(getLastCopy()).toBeNull()
  })

  it('a cópia de outro botão toma o lugar da anterior', () => {
    markCopied('a', 'url')
    markCopied('b', 'token')

    expect(getLastCopy()).toEqual({ owner: 'b', value: 'token' })
  })

  it('cópia seguida reinicia a contagem', () => {
    markCopied('a', 'url')
    vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 500)
    markCopied('a', 'url')
    vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 500)

    expect(getLastCopy()).not.toBeNull()

    vi.advanceTimersByTime(500)

    expect(getLastCopy()).toBeNull()
  })

  it('avisa quem assina na cópia e quando o ✓ some, e não depois de cancelar', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeLastCopy(listener)

    markCopied('a', 'url')
    expect(listener).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(COPIED_FEEDBACK_MS)
    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    markCopied('a', 'url')
    expect(listener).toHaveBeenCalledTimes(2)
  })

  describe('isCopiedBy', () => {
    it('é do botão que copiou, com o mesmo texto', () => {
      expect(isCopiedBy({ owner: 'a', value: 'url' }, 'a', 'url')).toBe(true)
    })

    it('não é de outro botão', () => {
      expect(isCopiedBy({ owner: 'a', value: 'url' }, 'b', 'url')).toBe(false)
    })

    it('não vale quando o texto do botão mudou', () => {
      expect(isCopiedBy({ owner: 'a', value: 'url' }, 'a', 'outra')).toBe(false)
    })

    it('sem cópia, não há ✓', () => {
      expect(isCopiedBy(null, 'a', '')).toBe(false)
    })
  })
})
