import { vi } from 'vitest'

import type { Mock } from 'vitest'

/** O `localStorage` ou o `sessionStorage` da janela. */
type StorageName = 'localStorage' | 'sessionStorage'

/** Um storage no lugar do da janela, com cada método espiável. */
export interface StubbedStorage {
  getItem: Mock<(key: string) => string | null>
  setItem: Mock<(key: string, value: string) => void>
  removeItem: Mock<(key: string) => void>
  clear: Mock<() => void>
  key: Mock<(index: number) => string | null>
  readonly length: number
}

/**
 * Troca o storage da janela por um que lança em toda operação, como na aba
 * privada ou com o armazenamento bloqueado.
 *
 * O storage inteiro é trocado, e o `Storage.prototype` não é espiado: o
 * happy-dom liga os métodos à instância no primeiro acesso, e a partir daí o
 * espião no protótipo não é chamado. O teste passaria sem passar pelo caminho
 * de erro (crm-frontend#1196). O `unstubGlobals` do `vite.config.ts` devolve o
 * storage de verdade depois de cada teste.
 *
 * @param name Qual storage trocar.
 * @returns O storage posto no lugar, para conferir o que a lib tentou fazer.
 */
export function stubUnavailableStorage(name: StorageName): StubbedStorage {
  const fail = (operation: string) => () => {
    throw new Error(`${name} indisponível (${operation})`)
  }

  const storage: StubbedStorage = {
    getItem: vi.fn<(key: string) => string | null>(fail('getItem')),
    setItem: vi.fn<(key: string, value: string) => void>(fail('setItem')),
    removeItem: vi.fn<(key: string) => void>(fail('removeItem')),
    clear: vi.fn<() => void>(fail('clear')),
    key: vi.fn<(index: number) => string | null>(fail('key')),
    length: 0,
  }

  vi.stubGlobal(name, storage)
  return storage
}

/**
 * Troca o storage da janela por um em memória, que funciona, com cada método
 * espiável. Serve ao teste que confere se a lib grava ou deixa de gravar, pelo
 * mesmo motivo de {@link stubUnavailableStorage}.
 *
 * @param name Qual storage trocar.
 * @returns O storage posto no lugar.
 */
export function stubMemoryStorage(name: StorageName): StubbedStorage {
  const items = new Map<string, string>()

  const storage: StubbedStorage = {
    getItem: vi.fn((key: string) => items.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      items.set(key, String(value))
    }),
    removeItem: vi.fn((key: string) => {
      items.delete(key)
    }),
    clear: vi.fn(() => {
      items.clear()
    }),
    key: vi.fn((index: number) => [...items.keys()][index] ?? null),
    get length() {
      return items.size
    },
  }

  vi.stubGlobal(name, storage)
  return storage
}
