import { afterEach, describe, expect, it, vi } from 'vitest'

import { setMockLoader, whenMockReady } from './mock-readiness.lib'

afterEach(() => {
  setMockLoader(null)
})

describe('whenMockReady', () => {
  it('fica pronto na hora sem carregador', async () => {
    await expect(whenMockReady()).resolves.toBeUndefined()
  })

  it('carrega uma vez só, mesmo com várias requisições ao mesmo tempo', async () => {
    const load = vi.fn(() => Promise.resolve())
    setMockLoader(load)

    await Promise.all([whenMockReady(), whenMockReady(), whenMockReady()])
    await whenMockReady()

    expect(load).toHaveBeenCalledTimes(1)
  })

  it('tenta de novo na próxima requisição quando a carga falha', async () => {
    const load = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('rede'))
      .mockResolvedValueOnce(undefined)
    setMockLoader(load)

    await expect(whenMockReady()).rejects.toThrow('rede')
    await expect(whenMockReady()).resolves.toBeUndefined()
    expect(load).toHaveBeenCalledTimes(2)
  })
})
