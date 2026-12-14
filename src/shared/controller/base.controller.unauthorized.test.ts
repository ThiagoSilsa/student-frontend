import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from './base.controller'

// Lib
import { isApiError } from '../lib/api-error'
import { clearAuthSession, getAuthToken, setAuthToken } from '../lib/auth-storage'

// Mock
import { jsonResponse } from '../mocks/mock-response.lib'

const STORED_TOKEN = 'stored-token'
const CALLER_TOKEN = 'caller-token'

/*
  O `redirectToLogin` daqui é o de verdade: o que se confere é a sessão
  guardada e o endereço da aba, que ele apagaria e trocaria.
*/
const originalLocation = window.location

let fetchSpy: ReturnType<typeof vi.spyOn>

/** Põe a aba numa página interna, onde o 401 levaria ao login. */
function stubLocation(pathname: string) {
  Object.defineProperty(window, 'location', {
    value: { pathname, href: pathname },
    writable: true,
    configurable: true,
  })
}

/** A chamada que falha, devolvendo o erro em vez de rejeitar. */
function failingRequest(request: Parameters<typeof baseController.makeRequest>[0]) {
  return baseController
    .makeRequest(request)
    .then(() => null)
    .catch((error: unknown) => error)
}

beforeEach(() => {
  clearAuthSession()
  setAuthToken(STORED_TOKEN)
  stubLocation('/home')
  fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => Promise.resolve(jsonResponse({ statusCode: 401 }, 401)))
})

afterEach(() => {
  fetchSpy.mockRestore()
  clearAuthSession()
  Object.defineProperty(window, 'location', {
    value: originalLocation,
    writable: true,
    configurable: true,
  })
})

describe('base.controller — o 401 só manda ao login quando a chamada levou o token guardado', () => {
  it('o 401 de uma chamada comum apaga a sessão guardada e manda ao login', async () => {
    const failure = await failingRequest({ endpoint: '/me', method: 'GET' })

    expect(isApiError(failure) && failure.statusCode).toBe(401)
    expect(getAuthToken()).toBeNull()
    expect(window.location.href).toBe('/')
  })

  it('o 401 de uma chamada pública sem cabeçalho segue mandando ao login', async () => {
    await failingRequest({ endpoint: '/auth/login', method: 'POST', isPublic: true })

    expect(getAuthToken()).toBeNull()
    expect(window.location.href).toBe('/')
  })

  it('o 401 de uma chamada com o token de quem chamou não manda ao login', async () => {
    clearAuthSession()
    await failingRequest({
      endpoint: '/outra-sessao',
      method: 'POST',
      isPublic: true,
      headers: { Authorization: `Bearer ${CALLER_TOKEN}` },
    })

    const options = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
    expect((options?.headers as Record<string, string>).Authorization).toBe(
      `Bearer ${CALLER_TOKEN}`,
    )
    expect(window.location.href).toBe('/home')
  })
})
