import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearAuthSession, setAuthSession } from '../lib/auth-storage'
import { isApiError } from '../lib/api-error'
import { errorResponse, jsonResponse } from '../mocks/mock-response.lib'
import { mockRoute } from '../mocks/mock-router.lib'
import { registerMockRoutes, resetMockRoutes } from '../mocks/mock-registry'
import { demoUserFromAccount, findDemoAccountByEmail } from '../mocks/mock-accounts/demo-accounts'
import baseController from './base.controller'

function demoSession(): void {
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo não encontrada')
  setAuthSession({ accessToken: 'demo-token', user: demoUserFromAccount(account) })
}

describe('base.controller — sessão demo (nunca faz fetch)', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    resetMockRoutes()
    clearAuthSession()
    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ remote: true }, 200))
  })

  afterEach(() => {
    fetchSpy.mockRestore()
    resetMockRoutes()
    clearAuthSession()
  })

  it('resolve pelo router e não chama fetch', async () => {
    demoSession()
    registerMockRoutes([
      mockRoute('GET', '/greet/:name', ({ params, query }) =>
        jsonResponse({ hello: params.name, echo: query.get('x') }),
      ),
    ])

    const result = await baseController.makeRequest({ endpoint: '/greet/ana?x=1', method: 'GET' })

    expect(result).toEqual({ hello: 'ana', echo: '1' })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('endpoint sem rota devolve envelope vazio sem rede', async () => {
    demoSession()

    const result = await baseController.makeRequest({ endpoint: '/sem/rota', method: 'GET' })

    expect(result).toMatchObject({ data: [], count: 0, offset: 0, limit: 0 })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('erro de rota vira ApiError com o status correto, sem rede', async () => {
    demoSession()
    registerMockRoutes([mockRoute('GET', '/falha', () => errorResponse('Não encontrado.', 404))])

    const attempt = baseController.makeRequest({ endpoint: '/falha', method: 'GET' })

    await expect(attempt).rejects.toSatisfy(
      (error: unknown) => isApiError(error) && error.statusCode === 404,
    )
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('responde blob em rota de arquivo, sem rede', async () => {
    demoSession()
    registerMockRoutes([
      mockRoute(
        'GET',
        '/arquivo',
        () =>
          new Response('conteudo', {
            status: 200,
            headers: { 'Content-Type': 'application/octet-stream' },
          }),
      ),
    ])

    const blob = await baseController.makeRequest({
      endpoint: '/arquivo',
      method: 'GET',
      responseType: 'blob',
    })

    // O corpo binário atravessa a resposta: o tamanho confirma que nada foi
    // corrompido nem tratado como texto.
    expect((blob as { size?: number }).size).toBe('conteudo'.length)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('base.controller — sessão real (fluxo atual intacto)', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    resetMockRoutes()
    clearAuthSession()
    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ remote: true }, 200))
  })

  afterEach(() => {
    fetchSpy.mockRestore()
    resetMockRoutes()
    clearAuthSession()
  })

  it('usa fetch com o endpoint e o método pedidos', async () => {
    const result = await baseController.makeRequest({ endpoint: '/real/path', method: 'GET' })

    expect(result).toEqual({ remote: true })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [url, options] = fetchSpy.mock.calls[0]
    expect(String(url)).toMatch(/\/real\/path$/)
    expect((options as RequestInit).method).toBe('GET')
  })

  it('não desvia para o mock mesmo com rotas registradas', async () => {
    registerMockRoutes([mockRoute('GET', '/real/path', () => jsonResponse({ mock: true }, 200))])

    const result = await baseController.makeRequest({ endpoint: '/real/path', method: 'GET' })

    expect(result).toEqual({ remote: true })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  /*
    O caso que motivou: o Cloudflare troca o 502 do backend pela página de erro
    dele, e os primeiros 200 caracteres do HTML iam parar no toast.
  */
  it('não transforma página de erro de proxy em mensagem', async () => {
    fetchSpy.mockResolvedValue(
      new Response('<!DOCTYPE html> <!--[if lt IE 7]> <html class="no-js ie6 oldie">', {
        status: 502,
        headers: { 'Content-Type': 'text/html; charset=UTF-8' },
      }),
    )

    const failure: unknown = await baseController
      .makeRequest({ endpoint: '/real/path', method: 'POST' })
      .catch((error: unknown) => error)

    expect(isApiError(failure)).toBe(true)
    if (!isApiError(failure)) return
    expect(failure.statusCode).toBe(502)
    expect(failure.payload?.message).toBeUndefined()
    expect(failure.message).not.toContain('<')
  })
})
