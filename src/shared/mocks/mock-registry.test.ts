import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockRoute, registerMockRoutes, resetMockRoutes, resolveMockResponse } from './index'

async function readJson(response: Response): Promise<unknown> {
  return response.json()
}

const emptyEnvelope = () => ({
  data: [],
  count: 0,
  offset: 0,
  limit: 0,
  query_parameters: [],
})

describe('mock-registry', () => {
  beforeEach(() => {
    resetMockRoutes()
  })

  afterEach(() => {
    resetMockRoutes()
  })

  it('responde uma rota registrada com Response JSON local', async () => {
    registerMockRoutes([
      mockRoute(
        'GET',
        '/greet/:name',
        ({ params, query }) =>
          new Response(JSON.stringify({ hello: params.name, echo: query.get('x') }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    ])

    const response = resolveMockResponse({ endpoint: '/greet/ana?x=1' })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    await expect(readJson(response)).resolves.toEqual({ hello: 'ana', echo: '1' })
  })

  it('repassa o corpo enviado ao resolver', async () => {
    const resolver = vi.fn(() => new Response(null, { status: 200 }))
    registerMockRoutes([mockRoute('POST', '/things', resolver)])

    resolveMockResponse({ endpoint: '/things', method: 'POST', body: { name: 'x' } })
    expect(resolver).toHaveBeenCalledWith(
      expect.objectContaining({ body: { name: 'x' }, endpoint: '/things' }),
    )
  })

  it('nunca chama fetch ao responder', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    registerMockRoutes([
      mockRoute('GET', '/greet/:name', () => new Response('{}', { status: 200 })),
    ])

    resolveMockResponse({ endpoint: '/greet/ana' })
    resolveMockResponse({ endpoint: '/sem-rota' })

    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('GET sem rota devolve envelope vazio (nunca vaza para a API)', async () => {
    const response = resolveMockResponse({ endpoint: '/sem/rota' })
    expect(response.status).toBe(200)
    await expect(readJson(response)).resolves.toEqual(emptyEnvelope())
  })

  it('mutação sem rota devolve sucesso genérico', async () => {
    const response = resolveMockResponse({ endpoint: '/sem/rota', method: 'DELETE' })
    expect(response.status).toBe(200)
    await expect(readJson(response)).resolves.toEqual({ message: 'Operação concluída.' })
  })

  it('GET sem rota devolve envelope vazio mesmo com query string', async () => {
    const response = resolveMockResponse({ endpoint: '/sem/rota?limit=5&offset=0' })
    await expect(readJson(response)).resolves.toEqual(emptyEnvelope())
  })

  it('prioriza rota fixa sobre parametrizada no despacho', async () => {
    registerMockRoutes([
      mockRoute('GET', '/team/users/:id', () => new Response('{"kind":"param"}', {})),
    ])
    registerMockRoutes([
      mockRoute('GET', '/team/users/me', () => new Response('{"kind":"fixed"}', {})),
    ])

    const response = resolveMockResponse({ endpoint: '/team/users/me' })
    await expect(readJson(response)).resolves.toEqual({ kind: 'fixed' })
  })

  it('substitui rota já registrada com mesmo método e padrão', async () => {
    registerMockRoutes([mockRoute('GET', '/greet', () => new Response('{"value":1}', {}))])
    registerMockRoutes([mockRoute('GET', '/greet', () => new Response('{"value":2}', {}))])

    const response = resolveMockResponse({ endpoint: '/greet' })
    await expect(readJson(response)).resolves.toEqual({ value: 2 })
  })

  it('devolve erro 500 quando o resolver lança', async () => {
    registerMockRoutes([
      mockRoute('GET', '/quebra', () => {
        throw new Error('boom')
      }),
    ])

    const response = resolveMockResponse({ endpoint: '/quebra' })
    expect(response.status).toBe(500)
    await expect(readJson(response)).resolves.toEqual({
      message: 'Não foi possível montar os dados de demonstração.',
    })
  })

  it('reset limpa as rotas registradas', async () => {
    registerMockRoutes([mockRoute('GET', '/greet', () => new Response('{"value":1}', {}))])
    resetMockRoutes()

    const response = resolveMockResponse({ endpoint: '/greet' })
    await expect(readJson(response)).resolves.toEqual(emptyEnvelope())
  })
})
