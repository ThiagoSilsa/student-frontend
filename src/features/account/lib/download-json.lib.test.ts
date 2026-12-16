import { afterEach, describe, expect, it, vi } from 'vitest'

import { downloadJson } from './download-json.lib'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('downloadJson (regras de conta e privacidade, §7.1)', () => {
  it('monta o arquivo, clica no link com o nome e libera a URL', async () => {
    vi.useFakeTimers()
    const create = vi.fn(() => 'blob:dados')
    const revoke = vi.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    downloadJson({ a: 1 }, 'meus-dados.json')

    expect(create).toHaveBeenCalledTimes(1)
    const blob = (create.mock.calls[0] as unknown as [Blob])[0]
    expect(blob.type).toBe('application/json')
    expect(JSON.parse(await blob.text())).toEqual({ a: 1 })
    expect(click).toHaveBeenCalledTimes(1)
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toBe('meus-dados.json')
    expect(document.querySelector('a[download]')).toBeNull()
    vi.runAllTimers()
    expect(revoke).toHaveBeenCalledWith('blob:dados')
  })
})
