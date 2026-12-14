import { describe, expect, it } from 'vitest'
import { matchMockRoute, mockRoute, normalizePath } from './mock-router.lib'
import { jsonResponse } from './mock-response.lib'

// ---------------------------------------------------------------------------
// normalizePath
// ---------------------------------------------------------------------------
describe('mock-router.lib — normalizePath', () => {
  it('remove barras das pontas', () => {
    expect(normalizePath('/team/users/')).toBe('team/users')
    expect(normalizePath('team/users')).toBe('team/users')
    expect(normalizePath('///x///')).toBe('x')
  })
})

// ---------------------------------------------------------------------------
// matchMockRoute
// ---------------------------------------------------------------------------
describe('mock-router.lib — matchMockRoute', () => {
  it('casa rota fixa pelo método e caminho', () => {
    const route = mockRoute('GET', '/greet', () => jsonResponse({ hi: true }))
    const match = matchMockRoute([route], 'GET', '/greet')
    expect(match?.route).toBe(route)
    expect(match?.params).toEqual({})
  })

  it('casa rota com :param e devolve os parâmetros decodificados', () => {
    const route = mockRoute('GET', '/team/users/:id', () => jsonResponse({ ok: true }))
    const match = matchMockRoute([route], 'GET', '/team/users/abc%20123')
    expect(match?.route).toBe(route)
    expect(match?.params).toEqual({ id: 'abc 123' })
  })

  it('extrai múltiplos parâmetros na ordem do padrão', () => {
    const route = mockRoute('GET', '/units/:unitId/leads/:leadId', () => jsonResponse({ ok: true }))
    const match = matchMockRoute([route], 'GET', '/units/u1/leads/l2')
    expect(match?.params).toEqual({ unitId: 'u1', leadId: 'l2' })
  })

  it('toleria barras extras no caminho pedido', () => {
    const route = mockRoute('GET', '/team/users/:id', () => jsonResponse({ ok: true }))
    expect(matchMockRoute([route], 'GET', '/team/users/9/')?.params).toEqual({ id: '9' })
    expect(matchMockRoute([route], 'GET', 'team/users/9')?.params).toEqual({ id: '9' })
  })

  it('ignora rota de outro método', () => {
    const route = mockRoute('POST', '/greet', () => jsonResponse({ ok: true }))
    expect(matchMockRoute([route], 'GET', '/greet')).toBeNull()
  })

  it('devolve null quando nenhuma rota casa', () => {
    const route = mockRoute('GET', '/team/users/:id', () => jsonResponse({ ok: true }))
    expect(matchMockRoute([route], 'GET', '/other')).toBeNull()
  })

  it('prioriza rota fixa sobre a parametrizada independente da ordem', () => {
    const paramRoute = mockRoute('GET', '/team/users/:id', () => jsonResponse({ kind: 'param' }))
    const fixedRoute = mockRoute('GET', '/team/users/me', () => jsonResponse({ kind: 'fixed' }))
    // A parametrizada vem primeiro de propósito: a fixa precisa vencer mesmo assim.
    const match = matchMockRoute([paramRoute, fixedRoute], 'GET', '/team/users/me')
    expect(match?.route).toBe(fixedRoute)
  })

  it('mantém a primeira registrada entre rotas do mesmo tipo', () => {
    const first = mockRoute('GET', '/team/users/:id', () => jsonResponse({ who: 'first' }))
    const second = mockRoute('GET', '/team/users/:other', () => jsonResponse({ who: 'second' }))
    const match = matchMockRoute([first, second], 'GET', '/team/users/1')
    expect(match?.route).toBe(first)
  })
})
