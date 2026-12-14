import { describe, expect, it, vi, afterEach } from 'vitest'

import { randomUuid } from './uuid'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('randomUuid', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gera um UUID v4 canônico', () => {
    expect(randomUuid()).toMatch(UUID_V4)
  })

  it('gera valores distintos', () => {
    const values = new Set(Array.from({ length: 50 }, () => randomUuid()))
    expect(values.size).toBe(50)
  })

  it('usa o fallback quando crypto.randomUUID não existe (contexto não seguro)', () => {
    // `crypto.randomUUID` só existe em contexto seguro (HTTPS/localhost). Servido
    // por HTTP simples ele some — e a tela de integrações não pode quebrar.
    vi.stubGlobal('crypto', {
      getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto),
    })

    expect(randomUuid()).toMatch(UUID_V4)
  })

  it('o fallback também gera valores distintos', () => {
    vi.stubGlobal('crypto', {
      getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto),
    })

    const values = new Set(Array.from({ length: 50 }, () => randomUuid()))
    expect(values.size).toBe(50)
  })
})
