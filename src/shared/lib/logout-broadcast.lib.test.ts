import { describe, expect, it, vi } from 'vitest'

// Lib
import { broadcastLogout, subscribeToLogout } from './logout-broadcast.lib'

// Test support
import { stubBroadcastChannel, stubMissingBroadcastChannel } from './broadcast-channel.test-support'

describe('logout-broadcast.lib', () => {
  it('o aviso chega a quem escuta, com a identidade do login', () => {
    stubBroadcastChannel()
    const onLogout = vi.fn()
    subscribeToLogout(onLogout)

    broadcastLogout('session-a')

    expect(onLogout).toHaveBeenCalledWith('session-a')
  })

  it('o aviso fecha o canal depois de enviar', () => {
    const channels = stubBroadcastChannel()

    broadcastLogout('session-a')

    expect(channels.openCount()).toBe(0)
  })

  it('ignora o que chega pelo canal sem a identidade', () => {
    const channels = stubBroadcastChannel()
    const onLogout = vi.fn()
    subscribeToLogout(onLogout)

    channels.deliver('crm:logout', { sessionId: 42 })
    channels.deliver('crm:logout', null)
    channels.deliver('crm:logout', 'session-a')

    expect(onLogout).not.toHaveBeenCalled()
  })

  it('para de escutar quando pedido', () => {
    const channels = stubBroadcastChannel()
    const onLogout = vi.fn()
    const unsubscribe = subscribeToLogout(onLogout)

    unsubscribe()
    broadcastLogout('session-a')

    expect(onLogout).not.toHaveBeenCalled()
    expect(channels.openCount()).toBe(0)
  })

  /*
    Sem `BroadcastChannel`, as outras abas seguem até o token vencer, como
    antes. Nada pode quebrar o Sair desta aba.
  */
  it('sem BroadcastChannel, não falha', () => {
    stubMissingBroadcastChannel()

    expect(() => broadcastLogout('session-a')).not.toThrow()
    expect(() => subscribeToLogout(vi.fn())()).not.toThrow()
  })
})
