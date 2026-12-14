// Testing
import { beforeEach, describe, expect, it } from 'vitest'

// Lib
import {
  LOGIN_ARRIVAL_WINDOW_MS,
  clearLoginArrival,
  hasLoginArrival,
  markLoginArrival,
} from './login-arrival.lib'

const now = new Date('2026-10-16T12:00:00Z').getTime()

describe('login-arrival', () => {
  beforeEach(() => {
    // Esvazia a marca que um teste anterior tenha deixado.
    clearLoginArrival()
  })

  it('sem login, a montagem não é chegada', () => {
    expect(hasLoginArrival(now)).toBe(false)
  })

  it('a montagem logo depois do login é chegada', () => {
    markLoginArrival(now)

    expect(hasLoginArrival(now + 400)).toBe(true)
  })

  // Uma renderização descartada e refeita precisa ver a mesma marca.
  it('ler não apaga a marca', () => {
    markLoginArrival(now)
    hasLoginArrival(now + 400)

    expect(hasLoginArrival(now + 500)).toBe(true)
  })

  it('depois de apagada, a chegada não vale mais', () => {
    markLoginArrival(now)
    clearLoginArrival()

    expect(hasLoginArrival(now + 400)).toBe(false)
  })

  it('aceita até o fim do prazo, e não depois', () => {
    markLoginArrival(now)

    expect(hasLoginArrival(now + LOGIN_ARRIVAL_WINDOW_MS)).toBe(true)
    expect(hasLoginArrival(now + LOGIN_ARRIVAL_WINDOW_MS + 1)).toBe(false)
  })
})
