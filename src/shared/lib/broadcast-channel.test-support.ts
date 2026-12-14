import { vi } from 'vitest'

/** O `BroadcastChannel` falso: entrega na hora, aos outros canais do mesmo nome. */
export interface StubbedBroadcastChannels {
  /** Quantos canais estão abertos agora. */
  openCount: () => number
  /** Entrega a mensagem a todos os canais abertos com o nome, como outra aba. */
  deliver: (name: string, data: unknown) => void
}

/**
 * Troca o `BroadcastChannel` da janela por um em memória, que entrega a
 * mensagem na hora. O de verdade entrega depois, e o teste precisaria esperar
 * sem saber quanto. O `unstubGlobals` do `vite.config.ts` devolve o original
 * depois de cada teste.
 * @returns Como contar os canais abertos e entregar uma mensagem de fora.
 */
export function stubBroadcastChannel(): StubbedBroadcastChannels {
  const open = new Set<FakeChannel>()

  class FakeChannel {
    readonly name: string
    onmessage: ((event: MessageEvent) => void) | null = null

    constructor(name: string) {
      this.name = name
      open.add(this)
    }

    postMessage(data: unknown) {
      for (const channel of [...open]) {
        if (channel !== this && channel.name === this.name) {
          channel.onmessage?.(new MessageEvent('message', { data }))
        }
      }
    }

    close() {
      open.delete(this)
    }
  }

  vi.stubGlobal('BroadcastChannel', FakeChannel)

  return {
    openCount: () => open.size,
    deliver: (name, data) => {
      for (const channel of [...open]) {
        if (channel.name === name) channel.onmessage?.(new MessageEvent('message', { data }))
      }
    },
  }
}

/** Tira o `BroadcastChannel` da janela, como nos navegadores que não o têm. */
export function stubMissingBroadcastChannel(): void {
  vi.stubGlobal('BroadcastChannel', undefined)
}
