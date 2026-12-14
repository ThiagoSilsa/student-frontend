import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { copyToClipboard } from './copy-to-clipboard'

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')

/**
 * Troca o `navigator.clipboard` do ambiente de teste.
 *
 * @param value - O dublê, ou `undefined` para simular contexto inseguro.
 */
const setClipboard = (value: unknown) => {
  Object.defineProperty(navigator, 'clipboard', {
    value,
    configurable: true,
  })
}

describe('copyToClipboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    if (original) {
      Object.defineProperty(navigator, 'clipboard', original)
      return
    }

    setClipboard(undefined)
  })

  it('copia e confirma quando a área de transferência responde', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard({ writeText })

    await expect(copyToClipboard('texto')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('texto')
  })

  /*
    Fora de contexto seguro o `navigator.clipboard` não existe, e o acesso
    estoura de forma **síncrona** — um `.catch()` encadeado não pegaria. É o
    motivo de este helper existir.
  */
  it('não estoura quando a área de transferência não existe', async () => {
    setClipboard(undefined)

    await expect(copyToClipboard('texto')).resolves.toBe(false)
  })

  it('não estoura quando o objeto existe sem o writeText', async () => {
    setClipboard({})

    await expect(copyToClipboard('texto')).resolves.toBe(false)
  })

  /** Permissão negada, ou documento sem foco. */
  it('devolve false quando a escrita é recusada', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'))
    setClipboard({ writeText })

    await expect(copyToClipboard('texto')).resolves.toBe(false)
  })
})
